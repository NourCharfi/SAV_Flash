import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { reclamationsApi } from '../../api/reclamations';
import { interventionsApi } from '../../api/interventions';
import { UpdateReclamationStatutDto } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';
import { formatDate } from '../../utils/formatters';

const ReclamationDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const reclamationId = parseInt(id || '0');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => reclamationsApi.deleteReclamation(reclamationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reclamations'] });
      toast.success('Réclamation supprimée avec succès');
      navigate('/responsable/reclamations');
    },
  });

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette réclamation ?')) {
      try {
        await deleteMutation.mutateAsync();
      } catch (error) {
        console.error('Error deleting reclamation:', error);
      }
    }
  };

  const { data: reclamation } = useQuery({
    queryKey: ['reclamation', reclamationId],
    queryFn: () => reclamationsApi.getReclamationById(reclamationId),
    enabled: !!reclamationId,
  });

  const { data: interventions } = useQuery({
    queryKey: ['interventions', 'reclamation', reclamationId],
    queryFn: () => interventionsApi.getInterventionsByReclamation(reclamationId),
    enabled: !!reclamationId,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateReclamationStatutDto) =>
      reclamationsApi.updateReclamationStatut(reclamationId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reclamation', reclamationId] });
      toast.success('Statut mis à jour');
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateReclamationStatutDto>();

   

  if (!reclamation?.data) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Réclamation non trouvée"
          breadcrumb={[
            { label: 'Dashboard', path: '/responsable' },
            { label: 'Réclamations', path: '/responsable/reclamations' },
            { label: 'Détails' },
          ]}
        />
        <Card>
          <CardBody>
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <p className="text-bodydark2 mb-4">La réclamation demandée n'existe pas.</p>
              <Button variant="primary" onClick={() => navigate('/responsable/reclamations')}>
                Retour aux réclamations
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  const rec = reclamation.data;

  const onSubmit = async (data: UpdateReclamationStatutDto) => {
    try {
      await updateMutation.mutateAsync(data);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Réclamation #${rec.id}`}
        subtitle={`Créée le ${formatDate(rec.dateCreation)}`}
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Réclamations', path: '/responsable/reclamations' },
          { label: `#${rec.id}` },
        ]}
        icon={
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        }
        actions={
          <div className="flex items-center gap-3">
            <StatusBadge status={rec.statut} />
            <Button
              onClick={handleDelete}
              loading={deleteMutation.isPending}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-2 px-4 rounded-xl shadow-md shadow-red-200 hover:shadow-red-300 transition-all duration-300 transform hover:scale-105"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Supprimer
              </div>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations Card */}
          <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <CardHeader className="relative">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Informations de la réclamation</h3>
              </div>
            </CardHeader>
            <CardBody className="relative">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="group/field p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 hover:shadow-md transition-all duration-200">
                    <label className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2 block">Client</label>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-md">
                        <span className="text-sm font-bold text-white">
                          {rec.clientPrenom?.charAt(0)}{rec.clientNom?.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="text-base font-semibold text-gray-900">
                          {rec.clientPrenom} {rec.clientNom}
                        </p>
                        <p className="text-sm text-gray-600">Client enregistré</p>
                      </div>
                    </div>
                  </div>
                  <div className="group/field p-4 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 hover:shadow-md transition-all duration-200">
                    <label className="text-xs font-semibold text-purple-700 uppercase tracking-wider mb-2 block">Article</label>
                    <p className="text-base font-semibold text-gray-900">{rec.articleNom}</p>
                    <p className="text-sm text-gray-600">Produit concerné</p>
                  </div>
                  <div className="group/field p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 hover:shadow-md transition-all duration-200">
                    <label className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-2 block">Date de création</label>
                    <p className="text-base font-semibold text-gray-900">{formatDate(rec.dateCreation)}</p>
                    <p className="text-sm text-gray-600">Réclamation initiée</p>
                  </div>
                  {rec.dateResolution && (
                    <div className="group/field p-4 rounded-xl bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-100 hover:shadow-md transition-all duration-200">
                      <label className="text-xs font-semibold text-orange-700 uppercase tracking-wider mb-2 block">Date de résolution</label>
                      <p className="text-base font-semibold text-gray-900">{formatDate(rec.dateResolution)}</p>
                      <p className="text-sm text-gray-600">Réclamation clôturée</p>
                    </div>
                  )}
                </div>
                <div className="space-y-6">
                  <div className="group/field p-4 rounded-xl bg-gradient-to-r from-gray-50 to-slate-50 border border-gray-200 hover:shadow-md transition-all duration-200">
                    <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2 block">Description</label>
                    <p className="text-sm text-gray-800 leading-relaxed bg-white/50 p-3 rounded-lg border">{rec.description}</p>
                  </div>
                  {rec.commentaireResponsable && (
                    <div className="group/field p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 hover:shadow-md transition-all duration-200">
                      <label className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2 block">Commentaire responsable</label>
                      <p className="text-sm text-gray-800 leading-relaxed bg-white/50 p-3 rounded-lg border">{rec.commentaireResponsable}</p>
                    </div>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Interventions Card */}
          <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <CardHeader className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Interventions</h3>
                </div>
                {rec.statut !== 'Resolue' && rec.statut !== 'Rejetee' && (
                  <Link
                    to={`/responsable/interventions/new/${rec.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Créer intervention
                  </Link>
                )}
              </div>
            </CardHeader>
            <CardBody className="relative p-0">
              {interventions?.data && interventions.data.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {interventions.data.map((intervention) => (
                    <Link
                      key={intervention.id}
                      to={`/responsable/interventions/${intervention.id}`}
                      className="group/intervention flex items-center justify-between p-6 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-cyan-50 transition-all duration-200 border-l-4 border-transparent hover:border-indigo-400"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-md group-hover/intervention:shadow-lg transition-shadow duration-200">
                          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-base font-semibold text-gray-900 group-hover/intervention:text-indigo-700 transition-colors duration-200">
                            Intervention #{intervention.id}
                          </p>
                          <p className="text-sm text-gray-600">
                            {intervention.technicienNom} · {formatDate(intervention.dateIntervention)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={intervention.statut} size="sm" />
                        <svg className="w-5 h-5 text-gray-400 group-hover/intervention:text-indigo-500 transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-6 shadow-md">
                    <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune intervention</h3>
                  <p className="text-gray-500 text-center mb-6 max-w-sm">Aucune intervention n'a encore été planifiée pour cette réclamation.</p>
                  {rec.statut !== 'Resolue' && rec.statut !== 'Rejetee' && (
                    <Link
                      to={`/responsable/interventions/new/${rec.id}`}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Créer une intervention
                    </Link>
                  )}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {rec.statut !== 'Resolue' && rec.statut !== 'Rejetee' ? (
            <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Mettre à jour le statut</h3>
                </div>
              </CardHeader>
              <CardBody className="relative">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="group/field">
                    <label htmlFor="statut" className="block text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
                      Statut de la réclamation
                    </label>
                    <div className="relative">
                      <select
                        {...register('statut', { required: 'Statut requis' })}
                        className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-200 text-gray-900 font-medium shadow-sm hover:shadow-md"
                      >
                        <option value="EnAttente">En Attente</option>
                        <option value="EnCours">En Cours</option>
                        <option value="Resolue">Résolue</option>
                        <option value="Rejetee">Rejetée</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    {errors.statut && (
                      <p className="mt-2 text-sm text-red-600 font-medium">{errors.statut.message}</p>
                    )}
                  </div>

                  <div className="group/field">
                    <label
                      htmlFor="commentaireResponsable"
                      className="block text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3"
                    >
                      Commentaire (optionnel)
                    </label>
                    <textarea
                      {...register('commentaireResponsable')}
                      rows={4}
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all duration-200 text-gray-900 placeholder-gray-400 resize-none shadow-sm hover:shadow-md"
                      placeholder="Ajoutez un commentaire sur cette mise à jour..."
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                    loading={updateMutation.isPending}
                  >
                    <span className="flex items-center justify-center gap-2">
                      {updateMutation.isPending ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Mise à jour...
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Mettre à jour le statut
                        </>
                      )}
                    </span>
                  </Button>
                </form>
              </CardBody>
            </Card>
          ) : (
            <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-gray-500/5 to-slate-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-md ${
                    rec.statut === 'Resolue' 
                      ? 'bg-gradient-to-br from-green-500 to-emerald-500' 
                      : 'bg-gradient-to-br from-red-500 to-rose-500'
                  }`}>
                    {rec.statut === 'Resolue' ? (
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Réclamation clôturée</h3>
                </div>
              </CardHeader>
              <CardBody className="relative">
                <div className="text-center py-8">
                  <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-6 shadow-lg ${
                    rec.statut === 'Resolue' ? 'bg-gradient-to-br from-green-100 to-emerald-100' : 'bg-gradient-to-br from-red-100 to-rose-100'
                  }`}>
                    {rec.statut === 'Resolue' ? (
                      <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <h4 className={`text-lg font-bold mb-2 ${
                    rec.statut === 'Resolue' ? 'text-green-700' : 'text-red-700'
                  }`}>
                    Réclamation {rec.statut === 'Resolue' ? 'résolue' : 'rejetée'}
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Cette réclamation a été {rec.statut === 'Resolue' ? 'traitée avec succès' : 'rejetée'} et ne peut plus être modifiée.
                  </p>
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Statut final</p>
                    <p className={`text-sm font-medium ${
                      rec.statut === 'Resolue' ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {rec.statut === 'Resolue' ? 'Résolue avec succès' : 'Rejetée'}
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReclamationDetailsPage;

