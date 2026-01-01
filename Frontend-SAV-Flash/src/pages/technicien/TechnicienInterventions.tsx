import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { interventionsApi } from '../../api/interventions';
import StatusBadge from '../../components/common/StatusBadge';
import { Card, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatTime } from '../../utils/formatters';
import { Icons } from '../../components/common/Icon';
import { toast } from 'react-toastify';
import { InterventionDto, UpdateInterventionTechnicienDto } from '../../types';

const TechnicienInterventions = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [selectedIntervention, setSelectedIntervention] = useState<InterventionDto | null>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Récupérer les interventions du technicien
  const { data: interventions, isLoading } = useQuery({
    queryKey: ['interventions', 'my-interventions'],
    queryFn: () => interventionsApi.getMyInterventions(),
  });

  // Mutation pour mettre à jour une intervention
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateInterventionTechnicienDto }) =>
      interventionsApi.updateInterventionByTechnicien(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interventions'] });
      toast.success('Intervention mise à jour avec succès');
      setShowUpdateModal(false);
      setSelectedIntervention(null);
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour');
    },
  });

  const handleStatusChange = (intervention: InterventionDto, newStatus: string) => {
    const updateData: UpdateInterventionTechnicienDto = {
      statut: newStatus,
      commentairesTechnicien: intervention.commentairesTechnicien,
    };

    updateMutation.mutate({ id: intervention.id, data: updateData });
  };

  const handleUpdateIntervention = (intervention: InterventionDto) => {
    setSelectedIntervention(intervention);
    setShowUpdateModal(true);
  };

  const handleSubmitUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const updateData: UpdateInterventionTechnicienDto = {
      statut: formData.get('statut') as string,
      commentairesTechnicien: formData.get('commentairesTechnicien') as string,
      dureeEstimee: formData.get('dureeEstimee') ? formData.get('dureeEstimee') as string : undefined,
      coutMainOeuvre: formData.get('coutMainOeuvre') ? parseFloat(formData.get('coutMainOeuvre') as string) : undefined,
    };

    updateMutation.mutate({ id: selectedIntervention!.id, data: updateData });
  };

  // Filtrer les interventions selon le statut
  const filteredInterventions = interventions?.data?.filter((intervention: InterventionDto) => {
    if (filterStatus === 'all') return true;
    return intervention.statut === filterStatus;
  }) || [];

  const statusOptions = [
    { value: 'all', label: 'Toutes les interventions' },
    { value: 'Planifiee', label: 'Planifiées' },
    { value: 'EnCours', label: 'En cours' },
    { value: 'Terminee', label: 'Terminées' },
    { value: 'Annulee', label: 'Annulées' },
    { value: 'Reporte', label: 'Reportées' },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header modernisé */}
        <PageHeader
          title="Mes Interventions"
          subtitle="Gérez vos interventions assignées"
          breadcrumb={[
            { label: 'Dashboard', path: '/technicien' },
            { label: 'Mes Interventions' },
          ]}
          icon={
            <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl shadow-lg">
              <Icons.Settings className="w-8 h-8 text-white" />
            </div>
          }
        />
        {/* Filtres modernisés */}
        <Card className="mb-8 shadow-xl border-0 bg-white/80 backdrop-blur-sm">
          <CardBody className="p-6">
            <div className="flex flex-wrap gap-3 items-center">
              <div className="flex items-center gap-2">
                <Icons.Settings className="w-5 h-5 text-gray-600" />
                <label className="font-medium text-gray-700">Filtrer par statut :</label>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={filterStatus === 'all' ? 'primary' : 'ghost'}
                  className={`transition-all duration-200 font-semibold ${filterStatus === 'all' ? 'shadow-lg bg-gradient-to-r from-purple-500 to-pink-600 text-white border-0' : 'hover:bg-purple-50 text-purple-600 hover:text-purple-700'}`}
                  onClick={() => setFilterStatus('all')}
                >
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                  Toutes
                </Button>
                <Button
                  size="sm"
                  variant={filterStatus === 'Planifiee' ? 'primary' : 'ghost'}
                  className={`transition-all duration-200 font-semibold ${filterStatus === 'Planifiee' ? 'shadow-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-0' : 'hover:bg-cyan-50 text-cyan-600 hover:text-cyan-700'}`}
                  onClick={() => setFilterStatus('Planifiee')}
                >
                  <div className="w-2 h-2 bg-cyan-500 rounded-full mr-2"></div>
                  Planifiées
                </Button>
                <Button
                  size="sm"
                  variant={filterStatus === 'EnCours' ? 'warning' : 'ghost'}
                  className={`transition-all duration-200 ${filterStatus === 'EnCours' ? 'shadow-lg bg-gradient-to-r from-yellow-500 to-amber-600' : 'hover:bg-yellow-50 text-yellow-600'}`}
                  onClick={() => setFilterStatus('EnCours')}
                >
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                  En cours
                </Button>
                <Button
                  size="sm"
                  variant={filterStatus === 'Terminee' ? 'success' : 'ghost'}
                  className={`transition-all duration-200 ${filterStatus === 'Terminee' ? 'shadow-lg bg-gradient-to-r from-green-500 to-emerald-600' : 'hover:bg-green-50 text-green-600'}`}
                  onClick={() => setFilterStatus('Terminee')}
                >
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Terminées
                </Button>
                <Button
                  size="sm"
                  variant={filterStatus === 'Annulee' ? 'danger' : 'ghost'}
                  className={`transition-all duration-200 ${filterStatus === 'Annulee' ? 'shadow-lg bg-gradient-to-r from-red-500 to-pink-600' : 'hover:bg-red-50 text-red-600'}`}
                  onClick={() => setFilterStatus('Annulee')}
                >
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                  Annulées
                </Button>
                <Button
                  size="sm"
                  variant={filterStatus === 'Reporte' ? 'warning' : 'ghost'}
                  className={`transition-all duration-200 ${filterStatus === 'Reporte' ? 'shadow-lg bg-gradient-to-r from-orange-500 to-red-600' : 'hover:bg-orange-50 text-orange-600'}`}
                  onClick={() => setFilterStatus('Reporte')}
                >
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  Reportées
                </Button>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
                <Icons.Settings className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-medium text-indigo-700">
                  {filteredInterventions.length} intervention(s)
                </span>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Liste des interventions modernisée */}
        <div className="space-y-6">
        {filteredInterventions.map((intervention: InterventionDto) => (
          <Card
            key={intervention.id}
            className="shadow-xl border-0 bg-white/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <CardBody className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                {/* Informations principales */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        Intervention #{intervention.id}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Icons.Settings className="w-4 h-4" />
                          {formatDate(intervention.dateIntervention)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Icons.Settings className="w-4 h-4" />
                          {formatTime(intervention.dateIntervention)}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={intervention.statut} type="intervention" />
                  </div>

                  {/* Détails supplémentaires */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Icons.Settings className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Durée estimée</span>
                      </div>
                      <p className="text-lg font-semibold text-blue-700">
                        {intervention.dureeEstimee ? formatTime(intervention.dureeEstimee) : 'Non définie'}
                      </p>
                    </div>

                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Icons.Settings className="w-4 h-4 text-emerald-600" />
                        <span className="text-sm font-medium text-gray-700">Montant total</span>
                      </div>
                      <p className="text-lg font-semibold text-emerald-700">
                        {intervention.montantTotal?.toFixed(2)} €
                      </p>
                    </div>

                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Icons.Settings className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-gray-700">Type</span>
                      </div>
                      <p className="text-lg font-semibold text-purple-700">
                        {intervention.estGratuite ? 'Gratuite' : 'Payante'}
                      </p>
                    </div>
                  </div>

                  {/* Commentaires */}
                  {intervention.commentaire && (
                    <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-lg border-l-4 border-amber-400 mb-3">
                      <div className="flex items-start gap-2">
                        <Icons.Settings className="w-5 h-5 text-amber-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-amber-800 mb-1">Commentaire client</p>
                          <p className="text-sm text-amber-700">{intervention.commentaire}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {intervention.commentairesTechnicien && (
                    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-lg border-l-4 border-indigo-400">
                      <div className="flex items-start gap-2">
                        <Icons.User className="w-5 h-5 text-indigo-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-indigo-800 mb-1">Mes notes</p>
                          <p className="text-sm text-indigo-700 italic">{intervention.commentairesTechnicien}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions améliorées */}
                <div className="flex flex-col gap-3 lg:w-48">
                  {intervention.statut === 'Planifiee' && (
                    <div className="space-y-3">
                      <Button
                        size="sm"
                        variant="success"
                        className="w-full text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0"
                        onClick={() => handleStatusChange(intervention, 'EnCours')}
                      >
                        <Icons.Check className="w-4 h-4 mr-2" />
                        Commencer l'intervention
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        className="w-full text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 border-0"
                        onClick={() => handleStatusChange(intervention, 'Annulee')}
                      >
                        <Icons.Close className="w-4 h-4 mr-2" />
                        Annuler
                      </Button>
                    </div>
                  )}
                  {intervention.statut === 'EnCours' && (
                    <div className="space-y-3">
                      <Button
                        size="sm"
                        variant="primary"
                        className="w-full text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-0"
                        onClick={() => handleStatusChange(intervention, 'Terminee')}
                      >
                        <Icons.Check className="w-4 h-4 mr-2" />
                        Marquer comme terminée
                      </Button>
                      <Button
                        size="sm"
                        variant="warning"
                        className="w-full text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 border-0"
                        onClick={() => handleStatusChange(intervention, 'Reporte')}
                      >
                        <Icons.ChevronRight className="w-4 h-4 mr-2" />
                        Reporter
                      </Button>
                    </div>
                  )}
                  {intervention.statut === 'Terminee' && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-3 rounded-lg border border-green-200">
                      <div className="flex items-center gap-2 text-green-700">
                        <Icons.Check className="w-5 h-5" />
                        <span className="text-sm font-medium">Intervention terminée</span>
                      </div>
                    </div>
                  )}
                  {intervention.statut === 'Annulee' && (
                    <div className="bg-gradient-to-r from-red-50 to-pink-50 p-3 rounded-lg border border-red-200">
                      <div className="flex items-center gap-2 text-red-700">
                        <Icons.Close className="w-5 h-5" />
                        <span className="text-sm font-medium">Intervention annulée</span>
                      </div>
                    </div>
                  )}
                  {intervention.statut === 'Reporte' && (
                    <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-3 rounded-lg border border-orange-200">
                      <div className="flex items-center gap-2 text-orange-700">
                        <Icons.ChevronRight className="w-5 h-5" />
                        <span className="text-sm font-medium">Intervention reportée</span>
                      </div>
                    </div>
                  )}
                  <div className="border-t border-gray-200 pt-3 mt-2">
                    <Button
                      size="sm"
                      variant="accent"
                      className="w-full text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 border-0"
                      onClick={() => handleUpdateIntervention(intervention)}
                    >
                      <Icons.Edit className="w-4 h-4 mr-2" />
                      Modifier les détails
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-full text-gray-700 font-semibold shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 rounded-2xl bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 border border-gray-300 hover:border-gray-400"
                    onClick={() => navigate(`/technicien/interventions/${intervention.id}`)}
                  >
                    <Icons.User className="w-4 h-4 mr-2" />
                    Voir tous les détails
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}

        {filteredInterventions.length === 0 && (
          <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
            <CardBody className="p-12">
              <div className="text-center">
                <div className="p-4 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                  <Icons.Settings className="w-10 h-10 text-gray-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {filterStatus === 'all' ? 'Aucune intervention' : `Aucune intervention ${statusOptions.find(opt => opt.value === filterStatus)?.label.toLowerCase()}`}
                </h3>
                <p className="text-gray-600 text-lg">
                  {filterStatus === 'all'
                    ? 'Vous n\'avez pas d\'interventions assignées pour le moment.'
                    : 'Aucune intervention ne correspond à ce filtre.'
                  }
                </p>
              </div>
            </CardBody>
          </Card>
        )}
      </div>

      {/* Modal de mise à jour modernisé */}
      {showUpdateModal && selectedIntervention && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all duration-300 scale-100">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg">
                  <Icons.Edit className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Mettre à jour l'intervention
                  </h3>
                  <p className="text-sm text-gray-600">#{selectedIntervention.id}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitUpdate} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Icons.Settings className="w-4 h-4 inline mr-2" />
                  Statut
                </label>
                <select
                  name="statut"
                  defaultValue={selectedIntervention.statut}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200"
                  required
                >
                  <option value="Planifiee">Planifiée</option>
                  <option value="EnCours">En cours</option>
                  <option value="Terminee">Terminée</option>
                  <option value="Annulee">Annulée</option>
                  <option value="Reporte">Reportée</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Icons.Settings className="w-4 h-4 inline mr-2" />
                  Durée estimée (HH:MM)
                </label>
                <input
                  type="time"
                  name="dureeEstimee"
                  defaultValue={selectedIntervention.dureeEstimee}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Icons.Settings className="w-4 h-4 inline mr-2" />
                  Coût main d'œuvre (€)
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="coutMainOeuvre"
                  defaultValue={selectedIntervention.coutMainOeuvre}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Icons.Settings className="w-4 h-4 inline mr-2" />
                  Notes (optionnel)
                </label>
                <textarea
                  name="commentairesTechnicien"
                  defaultValue={selectedIntervention.commentairesTechnicien || ''}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 h-32 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200 resize-none"
                  placeholder="Ajoutez vos notes sur l'intervention..."
                />
              </div>

              <div className="flex gap-4 pt-6 border-t border-gray-100">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowUpdateModal(false);
                    setSelectedIntervention(null);
                  }}
                  className="flex-1 py-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-500"
                >
                  <Icons.Close className="w-4 h-4 mr-2" />
                  Annuler
                </Button>
                <Button
                  type="submit"
                  loading={updateMutation.isPending}
                  variant="primary"
                  className="flex-1 py-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
                >
                  <Icons.Check className="w-4 h-4 mr-2" />
                  Mettre à jour
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default TechnicienInterventions;