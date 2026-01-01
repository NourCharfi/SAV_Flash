import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { interventionsApi } from '../../api/interventions';
import StatusBadge from '../../components/common/StatusBadge';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { formatDate, formatCurrency } from '../../utils/formatters';

const InterventionsListPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const technicienId = searchParams.get('technicien');
  const [page, setPage] = useState(1);
  const [statut, setStatut] = useState<string>('');
  const pageSize = 10;

  const { data } = useQuery({
    queryKey: ['interventions', page, statut, technicienId],
    queryFn: async () => {
      if (technicienId) {
        return await interventionsApi.getInterventionsByTechnicien(parseInt(technicienId));
      }
      return await interventionsApi.getAllInterventions(page, pageSize, statut || undefined);
    },
  } as any);

   

  const interventions = technicienId ? ((data as any)?.data || []) : ((data as any)?.data?.items || []);
  const totalCount = technicienId ? ((data as any)?.data?.length || 0) : ((data as any)?.data?.totalCount || 0);
  const totalPages = technicienId ? 1 : Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        title={technicienId ? "Interventions du technicien" : "Interventions"}
        subtitle={technicienId ? "Liste des interventions assignées à ce technicien" : "Gestion des interventions techniques"}
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Interventions' },
        ]}
        icon={
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-200">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            </svg>
          </div>
        }
        actions={
          <Button
            onClick={() => navigate('/responsable/interventions/new')}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all duration-300 transform hover:scale-105"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nouvelle intervention
            </div>
          </Button>
        }
      />

      {/* Filters - Only show when not filtering by technicien */}
      {!technicienId && (
        <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-blue-50/30 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <CardBody className="relative p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">Filtres de recherche</h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Filtrer par statut
                  </label>
                  <select
                    value={statut}
                    onChange={(e) => {
                      setStatut(e.target.value);
                      setPage(1);
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md appearance-none"
                  >
                    <option value="">Tous les statuts</option>
                    <option value="Planifiee">📅 Planifiée</option>
                    <option value="EnCours">🔄 En Cours</option>
                    <option value="Terminee">✅ Terminée</option>
                    <option value="Annulee">❌ Annulée</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-blue-700 font-semibold bg-gradient-to-r from-blue-100 to-indigo-100 px-6 py-3 rounded-full shadow-md border border-blue-200">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                </svg>
                <span>{totalCount} intervention(s)</span>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Interventions List */}
      <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <CardBody className="relative p-0">
          {interventions.length === 0 ? (
            <EmptyState
              title="Aucune intervention trouvée"
              description="Il n'y a pas d'interventions correspondant à vos critères de recherche."
              icon={
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  </svg>
                </div>
              }
              action={
                <Button onClick={() => navigate('/responsable/interventions/new')} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all duration-300 transform hover:scale-105">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Créer une intervention
                  </div>
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {interventions.map((intervention: any) => (
                <Link
                  key={intervention.id}
                  to={`/responsable/interventions/${intervention.id}`}
                  className="group/item relative flex items-start justify-between p-6 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/50 transition-all duration-300 border-l-4 border-transparent hover:border-blue-400 hover:shadow-md"
                >
                  <div className="flex items-start gap-5 flex-1 min-w-0">
                    <div className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300 group-hover/item:scale-110 ${
                      intervention.statut === 'Planifiee' ? 'bg-gradient-to-br from-yellow-400 to-orange-500 shadow-yellow-200' :
                      intervention.statut === 'EnCours' ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-200' :
                      intervention.statut === 'Terminee' ? 'bg-gradient-to-br from-green-500 to-emerald-600 shadow-green-200' :
                      'bg-gradient-to-br from-red-500 to-pink-600 shadow-red-200'
                    }`}>
                      <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-lg font-bold text-gray-900 group-hover/item:text-blue-700 transition-colors">
                          Intervention #{intervention.id}
                        </h3>
                        <StatusBadge status={intervention.statut} size="sm" />
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-100">
                          <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          <span className="font-medium">Technicien:</span>
                          <span className="text-gray-800">{intervention.technicienNom}</span>
                        </div>
                      </div>
                      {intervention.commentaire && (
                        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 rounded-r-lg shadow-sm">
                          <p className="text-sm text-gray-700 italic leading-relaxed">
                            "{intervention.commentaire}"
                          </p>
                        </div>
                      )}
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-100">
                          <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span className="font-medium">{formatDate(intervention.dateIntervention)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3 ml-6">
                    <div className="text-right bg-white px-4 py-3 rounded-xl shadow-md border border-gray-100">
                      <span className="text-2xl font-bold text-gray-900 group-hover/item:text-blue-700 transition-colors">
                        {formatCurrency(intervention.montantTotal)}
                      </span>
                      <p className="text-xs text-gray-500 mt-1 font-medium">Montant total</p>
                    </div>
                    <div className="flex items-center gap-2 text-blue-600 group-hover/item:text-blue-700 transition-colors bg-blue-50 px-3 py-2 rounded-lg group-hover/item:bg-blue-100">
                      <span className="text-sm font-medium">Voir détails</span>
                      <svg className="w-5 h-5 transition-transform group-hover/item:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};

export default InterventionsListPage;

