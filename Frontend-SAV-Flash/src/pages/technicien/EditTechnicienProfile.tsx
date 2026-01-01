import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { techniciensApi } from '../../api/techniciens';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';
import { UpdateTechnicienDto } from '../../types';

const EditTechnicienProfile = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  // Récupérer les informations du technicien
  const { data: technicien, isLoading } = useQuery({
    queryKey: ['technicien', user?.technicienId],
    queryFn: () => techniciensApi.getMyProfile(),
    enabled: !!user?.technicienId,
  });

  // Mutation pour mettre à jour le profil
  const updateMutation = useMutation({
    mutationFn: (data: UpdateTechnicienDto) =>
      techniciensApi.updateMyProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technicien'] });
      toast.success('Profil mis à jour avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour du profil');
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const updateData: UpdateTechnicienDto = {
      nom: formData.get('nom') as string,
      prenom: formData.get('prenom') as string,
      email: formData.get('email') as string,
      telephone: formData.get('telephone') as string,
      specialite: formData.get('specialite') as string,
      estDisponible: profile.estDisponible,
    };

    updateMutation.mutate(updateData);
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Chargement...</div>;
  }

  if (!technicien?.data) {
    return <div className="text-center py-8 text-gray-500">Profil non trouvé</div>;
  }

  const profile = technicien.data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mon Profil</h1>
        <p className="text-gray-600">Modifiez vos informations personnelles</p>
      </div>

      <Card className="group relative overflow-hidden bg-gradient-to-br from-indigo-50 to-purple-50/30 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <CardHeader className="relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Informations Personnelles</h2>
              <p className="text-sm text-gray-600">Mettez à jour vos coordonnées</p>
            </div>
          </div>
        </CardHeader>
        <CardBody className="relative">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="group">
                <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-indigo-600 transition-colors duration-200">
                  Prénom
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="prenom"
                    defaultValue={profile.prenom}
                    className="w-full rounded-xl border-2 border-gray-200 bg-white py-3 px-4 pl-12 font-medium outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-300 text-black shadow-sm"
                    placeholder="Votre prénom"
                    required
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="group">
                <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-indigo-600 transition-colors duration-200">
                  Nom
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="nom"
                    defaultValue={profile.nom}
                    className="w-full rounded-xl border-2 border-gray-200 bg-white py-3 px-4 pl-12 font-medium outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-300 text-black shadow-sm"
                    placeholder="Votre nom"
                    required
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-9 0V1m10 3V1m0 3l1 1v16a2 2 0 01-2 2H6a2 2 0 01-2-2V5l1-1z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-indigo-600 transition-colors duration-200">
                Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  defaultValue={profile.email}
                  className="w-full rounded-xl border-2 border-gray-200 bg-white py-3 px-4 pl-12 font-medium outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-300 text-black shadow-sm"
                  placeholder="votre.email@exemple.com"
                  required
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-indigo-600 transition-colors duration-200">
                Téléphone
              </label>
              <div className="relative">
                <input
                  type="tel"
                  name="telephone"
                  defaultValue={profile.telephone}
                  className="w-full rounded-xl border-2 border-gray-200 bg-white py-3 px-4 pl-12 font-medium outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-300 text-black shadow-sm"
                  placeholder="+33 6 12 34 56 78"
                  required
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-indigo-600 transition-colors duration-200">
                Spécialité
              </label>
              <div className="relative">
                <select
                  name="specialite"
                  defaultValue={profile.specialite}
                  className="w-full rounded-xl border-2 border-gray-200 bg-white py-3 px-4 pl-12 font-medium outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 hover:border-indigo-300 text-black shadow-sm appearance-none"
                  required
                >
                  <option value="">Sélectionnez une spécialité</option>
                  <option value="Plomberie">Plomberie</option>
                  <option value="Chauffage">Chauffage</option>
                  <option value="Climatisation">Climatisation</option>
                  <option value="Électricité">Électricité</option>
                  <option value="Sanitaires">Sanitaires</option>
                  <option value="Robinetterie">Robinetterie</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Autre">Autre</option>
                </select>
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100">
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                className="w-full px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 border-2 border-indigo-400"
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {updateMutation.isPending ? 'Mise à jour...' : 'Mettre à jour le profil'}
                </div>
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <Card className="group relative overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50/30 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <CardHeader className="relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-md">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Informations Professionnelles</h2>
              <p className="text-sm text-gray-600">Vos statistiques et informations d'emploi</p>
            </div>
          </div>
        </CardHeader>
        <CardBody className="relative">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date d'embauche
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md">
                {new Date(profile.dateEmbauche).toLocaleDateString('fr-FR')}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Statut
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md">
                {profile.estDisponible ? 'Disponible' : 'Occupé'}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Statistiques
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {profile.stats?.nombreInterventionsTotal || 0}
                </div>
                <div className="text-sm text-gray-600">Interventions</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {profile.stats?.nombreInterventionsTerminees || 0}
                </div>
                <div className="text-sm text-gray-600">Terminées</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {profile.stats?.nombreInterventionsEnCours || 0}
                </div>
                <div className="text-sm text-gray-600">En cours</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {profile.stats?.tauxReussite?.toFixed(1) || '0.0'}%
                </div>
                <div className="text-sm text-gray-600">Taux réussite</div>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default EditTechnicienProfile;