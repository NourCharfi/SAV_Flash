import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { techniciensApi } from '../../api/techniciens';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';

const TechniciensListPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [disponible, setDisponible] = useState<boolean | undefined>(undefined);

  const { data } = useQuery({
    queryKey: ['techniciens', disponible],
    queryFn: () => techniciensApi.getAllTechniciens(disponible),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => techniciensApi.deleteTechnicien(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['techniciens'] });
      toast.success('Technicien supprimé avec succès');
    },
  });

  const toggleDisponibiliteMutation = useMutation({
    mutationFn: ({ id, estDisponible }: { id: number; estDisponible: boolean }) =>
      techniciensApi.updateDisponibilite(id, { estDisponible }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['techniciens'] });
      toast.success('Disponibilité mise à jour');
    },
  });

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce technicien ?')) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (error) {
        console.error('Error deleting technicien:', error);
      }
    }
  };

  const handleToggleDisponibilite = async (id: number, currentStatus: boolean, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleDisponibiliteMutation.mutateAsync({ id, estDisponible: !currentStatus });
    } catch (error) {
      console.error('Error toggling disponibilite:', error);
    }
  };

   

  const techniciens = data?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Techniciens"
        subtitle="Gestion des techniciens"
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Techniciens' },
        ]}
        icon={
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        }
        actions={
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => navigate('/responsable/evaluations')}
              className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 border-2 border-yellow-400 text-white"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
                Évaluations
              </div>
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate('/responsable/techniciens/new')}
              className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-2 border-blue-400"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Nouveau technicien
              </div>
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-blue-50/30 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <CardBody className="relative p-6">
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Filtrer par disponibilité</label>
                  <div className="relative">
                    <select
                      value={disponible === undefined ? '' : disponible.toString()}
                      onChange={(e) => {
                        const value = e.target.value;
                        setDisponible(value === '' ? undefined : value === 'true');
                      }}
                      className="w-full rounded-xl border-2 border-gray-200 bg-white py-3 px-4 pl-12 font-medium outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 hover:border-blue-300 text-black shadow-sm appearance-none min-w-[220px]"
                    >
                      <option value="">Tous les techniciens</option>
                      <option value="true">Disponibles</option>
                      <option value="false">Non disponibles</option>
                    </select>
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                      </svg>
                    </div>
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 px-4 py-3 rounded-xl border border-blue-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <span>{techniciens.length} technicien{techniciens.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Techniciens List */}
      <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50/30 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <CardBody className="relative p-0">
          {techniciens.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun technicien</h3>
              <p className="text-gray-600 mb-6">Commencez par ajouter votre premier technicien.</p>
              <Button
                variant="primary"
                onClick={() => navigate('/responsable/techniciens/new')}
                className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-2 border-blue-400"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Ajouter un technicien
                </div>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {techniciens.map((technicien) => (
                <div
                  key={technicien.id}
                  className="group/item relative p-6 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/50 transition-all duration-300 border-b border-gray-50 last:border-b-0"
                >
                  <div className="flex items-center justify-between gap-6">
                    <Link
                      to={`/responsable/techniciens/${technicien.id}`}
                      className="flex items-center gap-6 flex-1 min-w-0"
                    >
                      <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md group-hover/item:shadow-lg transition-all duration-300">
                        <span className="text-lg font-bold text-white">
                          {technicien.nomComplet?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900 group-hover/item:text-blue-600 transition-colors duration-200">
                            {technicien.nomComplet}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm border ${
                              technicien.estDisponible
                                ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200'
                                : 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border-red-200'
                            }`}
                          >
                            <span className={`w-2 h-2 rounded-full animate-pulse ${
                              technicien.estDisponible ? 'bg-green-500' : 'bg-red-500'
                            }`}></span>
                            {technicien.estDisponible ? 'Disponible' : 'Indisponible'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-3 font-medium">{technicien.specialite}</p>
                        <div className="flex items-center gap-6 text-xs text-gray-500">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center">
                              <svg className="w-3 h-3 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                            </div>
                            {technicien.email}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full bg-purple-100 flex items-center justify-center">
                              <svg className="w-3 h-3 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              </svg>
                            </div>
                            {technicien.nombreInterventions} intervention{technicien.nombreInterventions !== 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                    </Link>

                    {/* Actions à droite */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {/* Bouton de disponibilité - Plus visible et en premier */}
                      <button
                        onClick={(e) => handleToggleDisponibilite(technicien.id, technicien.estDisponible, e)}
                        className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl border-2 ${
                          technicien.estDisponible
                            ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white hover:from-red-600 hover:to-pink-700 border-red-400'
                            : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 border-green-400'
                        }`}
                        disabled={toggleDisponibiliteMutation.isPending}
                        title={technicien.estDisponible ? 'Marquer indisponible' : 'Marquer disponible'}
                      >
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            {technicien.estDisponible ? (
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            ) : (
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            )}
                          </svg>
                          <span className="hidden sm:inline">
                            {technicien.estDisponible ? 'Indisponible' : 'Disponible'}
                          </span>
                        </div>
                      </button>

                      {/* Bouton Modifier */}
                      <button
                        onClick={() => navigate(`/responsable/techniciens/${technicien.id}/edit`)}
                        className="p-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 hover:from-blue-100 hover:to-indigo-100 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg border border-blue-200"
                        title="Modifier"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>

                      {/* Bouton Interventions */}
                      <button
                        onClick={() => navigate(`/responsable/interventions?technicien=${technicien.id}`)}
                        className="p-3 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 text-purple-600 hover:from-purple-100 hover:to-pink-100 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg border border-purple-200"
                        title="Voir les interventions"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        </svg>
                      </button>

                      {/* Bouton Évaluations */}
                      <button
                        onClick={() => navigate(`/responsable/evaluations?technicien=${technicien.id}`)}
                        className="p-3 rounded-xl bg-gradient-to-r from-yellow-50 to-amber-50 text-yellow-600 hover:from-yellow-100 hover:to-amber-100 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg border border-yellow-200"
                        title="Voir les évaluations"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      </button>

                      {/* Bouton Supprimer */}
                      <button
                        onClick={(e) => handleDelete(technicien.id, e)}
                        className="p-3 rounded-xl bg-gradient-to-r from-red-50 to-pink-50 text-red-600 hover:from-red-100 hover:to-pink-100 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg border border-red-200"
                        disabled={deleteMutation.isPending}
                        title="Supprimer"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>

                      {/* Bouton Détails */}
                      <Link
                        to={`/responsable/techniciens/${technicien.id}`}
                        className="p-3 rounded-xl bg-gradient-to-r from-gray-50 to-slate-50 text-gray-600 hover:from-gray-100 hover:to-slate-100 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg border border-gray-200"
                        title="Voir les détails"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default TechniciensListPage;

