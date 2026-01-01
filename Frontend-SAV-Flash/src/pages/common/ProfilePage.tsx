import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/auth';
import { clientsApi } from '../../api/clients';
import { techniciensApi } from '../../api/techniciens';
import { UpdateClientDto, UpdateTechnicienDto, CreateClientDto } from '../../types';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';
import { Icons } from '../../components/common/Icon';

interface ProfileFormData {
  email: string;
  nom?: string;
  prenom?: string;
  telephone?: string;
  adresse?: string;
  specialite?: string;
}

const ProfilePage = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  // Récupérer les informations de base de l'utilisateur
  const { data: userData } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => authApi.getCurrentUser(),
  });

  // Récupérer les informations spécifiques selon le rôle
  const { data: profileData } = useQuery({
    queryKey: ['profile', user?.role],
    queryFn: async () => {
      if (user?.role === 'Client') {
        const result = await clientsApi.getMyProfile();
        return result.success ? result.data : null;
      } else if (user?.role === 'Technicien') {
        const result = await techniciensApi.getMyProfile();
        return result.success ? result.data : null;
      } else if (user?.role === 'Admin' || user?.role === 'ResponsableSAV') {
        // Pour les responsables, récupérer les données depuis localStorage
        const storedData = localStorage.getItem('responsable_profile');
        if (storedData) {
          return JSON.parse(storedData);
        }
        // Valeurs par défaut si rien n'est stocké
        return {
          nom: '',
          prenom: '',
          telephone: '',
        };
      }
      return null;
    },
    enabled: !!user?.role,
  });

  const updateEmailMutation = useMutation({
    mutationFn: (data: { newEmail: string }) => authApi.updateEmail(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-user'] });
      toast.success('Email mis à jour avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour de l\'email');
    },
  });

  const updateClientMutation = useMutation({
    mutationFn: (data: UpdateClientDto) => clientsApi.updateMyProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profil mis à jour avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour du profil');
    },
  });

  const createClientMutation = useMutation({
    mutationFn: (data: CreateClientDto) => clientsApi.createMyProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profil créé avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de la création du profil');
    },
  });

  const updateTechnicienMutation = useMutation({
    mutationFn: (data: UpdateTechnicienDto) => techniciensApi.updateMyProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profil mis à jour avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour du profil');
    },
  });

  const updateResponsableMutation = useMutation({
    mutationFn: async (data: { nom?: string; prenom?: string; telephone?: string }) => {
      // Stocker les données localement dans localStorage pour les responsables
      const responsableData = {
        nom: data.nom || '',
        prenom: data.prenom || '',
        telephone: data.telephone || '',
      };
      localStorage.setItem('responsable_profile', JSON.stringify(responsableData));
      return Promise.resolve(responsableData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profil mis à jour avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour du profil');
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProfileFormData>();

  const currentUser = userData?.data;
  const profile = profileData;

  // Reset form when data is loaded
  React.useEffect(() => {
    if (currentUser && profile) {
      reset({
        email: currentUser.email,
        nom: profile.nom || '',
        prenom: profile.prenom || '',
        telephone: profile.telephone || '',
        adresse: (profile as any).adresse || '',
        specialite: (profile as any).specialite || '',
      });
    } else if (currentUser) {
      reset({
        email: currentUser.email,
      });
    }
  }, [currentUser, profile, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    try {
      // Update email if changed
      if (data.email !== currentUser?.email) {
        await updateEmailMutation.mutateAsync({ newEmail: data.email });
      }

      // Update or create profile based on role
      if (user?.role === 'Client') {
        if (profile) {
          // Update existing profile
          await updateClientMutation.mutateAsync({
            nom: data.nom!,
            prenom: data.prenom!,
            telephone: data.telephone!,
            adresse: data.adresse!,
          });
        } else {
          // Create new profile
          await createClientMutation.mutateAsync({
            nom: data.nom!,
            prenom: data.prenom!,
            telephone: data.telephone!,
            adresse: data.adresse!,
          });
        }
      } else if (user?.role === 'Technicien' && profile) {
        await updateTechnicienMutation.mutateAsync({
          nom: data.nom!,
          prenom: data.prenom!,
          email: data.email, // L'email est déjà mis à jour via authApi
          telephone: data.telephone!,
          specialite: data.specialite!,
          estDisponible: (profile as any).estDisponible || true,
        });
      } else if ((user?.role === 'Admin' || user?.role === 'ResponsableSAV') && profile) {
        // Pour les responsables, on ne peut mettre à jour que l'email pour l'instant
        // Les autres informations sont stockées localement
        await updateResponsableMutation.mutateAsync({
          nom: data.nom,
          prenom: data.prenom,
          telephone: data.telephone,
        });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const getPageTitle = () => {
    switch (user?.role) {
      case 'Client':
        return 'Mon Profil Client';
      case 'Technicien':
        return 'Mon Profil Technicien';
      case 'ResponsableSAV':
      case 'Admin':
        return 'Mon Profil Responsable';
      default:
        return 'Mon Profil';
    }
  };

  const getBreadcrumb = () => {
    const basePath = user?.role === 'Client' ? '/client' :
                    user?.role === 'Technicien' ? '/technicien' : '/responsable';
    return [
      { label: 'Dashboard', path: `${basePath}/dashboard` },
      { label: 'Profil' }
    ];
  };

  const getRoleIcon = () => {
    switch (user?.role) {
      case 'Client':
        return <Icons.User className="w-8 h-8 text-white" />;
      case 'Technicien':
        return <Icons.User className="w-8 h-8 text-white" />;
      case 'ResponsableSAV':
      case 'Admin':
        return <Icons.User className="w-8 h-8 text-white" />;
      default:
        return <Icons.User className="w-8 h-8 text-white" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Header modernisé */}
        <PageHeader
          title={getPageTitle()}
          subtitle="Gérer vos informations personnelles"
          breadcrumb={getBreadcrumb()}
          icon={
            <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg">
              {getRoleIcon()}
            </div>
          }
        />

        {/* Contenu principal */}
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
            <CardBody className="p-8">
              <div className="text-center mb-8">
                <div className="p-4 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                  {getRoleIcon()}
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Informations Personnelles</h2>
                <p className="text-gray-600">Mettez à jour vos informations pour un meilleur service</p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {/* Email - commun à tous */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      <div className="flex items-center gap-2">
                        <Icons.Mail className="w-4 h-4 text-indigo-600" />
                        Email *
                      </div>
                    </label>
                    <div className="relative">
                      <input
                        {...register('email', {
                          required: 'Email requis',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Email invalide',
                          },
                        })}
                        type="email"
                        disabled={user?.role === 'Technicien' && !profile}
                        className={`w-full px-4 py-3 pl-12 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all duration-200 bg-white hover:border-indigo-300 text-gray-900 placeholder-gray-500 ${user?.role === 'Technicien' && !profile ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                        placeholder="votre.email@example.com"
                      />
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                        <Icons.Mail className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                    {errors.email && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <Icons.Exclamation className="w-4 h-4" />
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  {/* Nom */}
                  {(user?.role === 'Client' || user?.role === 'Technicien' || user?.role === 'Admin' || user?.role === 'ResponsableSAV') && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        <div className="flex items-center gap-2">
                          <Icons.User className="w-4 h-4 text-emerald-600" />
                          Nom *
                        </div>
                      </label>
                      <div className="relative">
                        <input
                          {...register('nom', { required: 'Nom requis' })}
                          type="text"
                          disabled={user?.role === 'Technicien' && !profile}
                          className={`w-full px-4 py-3 pl-12 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 transition-all duration-200 bg-white hover:border-emerald-300 text-gray-900 placeholder-gray-500 ${user?.role === 'Technicien' && !profile ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                          placeholder="Votre nom"
                        />
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                          <Icons.User className="w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      {errors.nom && (
                        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                          <Icons.Exclamation className="w-4 h-4" />
                          {errors.nom.message}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Prénom */}
                  {(user?.role === 'Client' || user?.role === 'Technicien' || user?.role === 'Admin' || user?.role === 'ResponsableSAV') && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        <div className="flex items-center gap-2">
                          <Icons.User className="w-4 h-4 text-blue-600" />
                          Prénom *
                        </div>
                      </label>
                      <div className="relative">
                        <input
                          {...register('prenom', { required: 'Prénom requis' })}
                          type="text"
                          disabled={user?.role === 'Technicien' && !profile}
                          className={`w-full px-4 py-3 pl-12 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-200 bg-white hover:border-blue-300 text-gray-900 placeholder-gray-500 ${user?.role === 'Technicien' && !profile ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                          placeholder="Votre prénom"
                        />
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                          <Icons.User className="w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      {errors.prenom && (
                        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                          <Icons.Exclamation className="w-4 h-4" />
                          {errors.prenom.message}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Téléphone */}
                  {(user?.role === 'Client' || user?.role === 'Technicien' || user?.role === 'Admin' || user?.role === 'ResponsableSAV') && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        <div className="flex items-center gap-2">
                          <Icons.Phone className="w-4 h-4 text-purple-600" />
                          Téléphone *
                        </div>
                      </label>
                      <div className="relative">
                        <input
                          {...register('telephone', { required: 'Téléphone requis' })}
                          type="tel"
                          disabled={user?.role === 'Technicien' && !profile}
                          className={`w-full px-4 py-3 pl-12 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-200 transition-all duration-200 bg-white hover:border-purple-300 text-gray-900 placeholder-gray-500 ${user?.role === 'Technicien' && !profile ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                          placeholder="+33 6 12 34 56 78"
                        />
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                          <Icons.Phone className="w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      {errors.telephone && (
                        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                          <Icons.Exclamation className="w-4 h-4" />
                          {errors.telephone.message}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Adresse - seulement pour les clients */}
                  {user?.role === 'Client' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        <div className="flex items-center gap-2">
                          <Icons.MapPin className="w-4 h-4 text-orange-600" />
                          Adresse *
                        </div>
                      </label>
                      <div className="relative">
                        <input
                          {...register('adresse', { required: 'Adresse requise' })}
                          type="text"
                          className="w-full px-4 py-3 pl-12 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200 transition-all duration-200 bg-white hover:border-orange-300 text-gray-900 placeholder-gray-500"
                          placeholder="Votre adresse complète"
                        />
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                          <Icons.MapPin className="w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      {errors.adresse && (
                        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                          <Icons.Exclamation className="w-4 h-4" />
                          {errors.adresse.message}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Spécialité - seulement pour les techniciens */}
                  {user?.role === 'Technicien' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        <div className="flex items-center gap-2">
                          <Icons.Settings className="w-4 h-4 text-teal-600" />
                          Spécialité
                        </div>
                      </label>
                      <div className="relative">
                        <input
                          {...register('specialite')}
                          type="text"
                          disabled
                          className="w-full px-4 py-3 pl-12 border-2 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200 text-gray-700 placeholder-gray-400 cursor-not-allowed"
                          placeholder="Votre spécialité"
                        />
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                          <Icons.Settings className="w-5 h-5 text-gray-400" />
                        </div>
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <Icons.Lock className="w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                        <Icons.Info className="w-3 h-3" />
                        La spécialité est définie par l'administrateur
                      </p>
                    </div>
                  )}
                </div>

                {/* Bouton de soumission */}
                <div className="flex justify-end pt-6 border-t border-gray-100">
                  {user?.role === 'Technicien' && !profile ? (
                    <div className="w-full text-center p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                      <Icons.Exclamation className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                      <p className="text-yellow-800 font-medium">Profil non trouvé</p>
                      <p className="text-yellow-600 text-sm">Votre profil technicien doit être créé par un responsable SAV. Veuillez contacter votre administrateur.</p>
                    </div>
                  ) : (
                    <Button
                      type="submit"
                      loading={updateEmailMutation.isPending || updateClientMutation.isPending || createClientMutation.isPending || updateTechnicienMutation.isPending || updateResponsableMutation.isPending}
                      className="px-8 py-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold rounded-xl border-0"
                    >
                      <Icons.Check className="w-4 h-4 mr-2" />
                      {profile ? 'Mettre à jour le profil' : 'Créer le profil'}
                    </Button>
                  )}
                </div>
              </form>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;