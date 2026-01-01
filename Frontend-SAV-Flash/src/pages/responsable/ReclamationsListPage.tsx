import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { reclamationsApi } from '../../api/reclamations';
import StatusBadge from '../../components/common/StatusBadge';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { formatDate } from '../../utils/formatters';

const ReclamationsListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [statut, setStatut] = useState<string>('');
  const pageSize = 10;

  // Get clientId from URL params
  const clientId = searchParams.get('clientId');
  const clientIdNum = clientId ? parseInt(clientId) : null;

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [statut, clientId]);

  // Query for all reclamations (paginated)
  const allReclamationsQuery = useQuery({
    queryKey: ['reclamations', page, statut],
    queryFn: () => reclamationsApi.getAllReclamations(page, pageSize, statut || undefined),
    enabled: !clientIdNum,
  });

  // Query for client-specific reclamations
  const clientReclamationsQuery = useQuery({
    queryKey: ['reclamations', 'client', clientId],
    queryFn: () => reclamationsApi.getReclamationsByClientId(clientIdNum!),
    enabled: !!clientIdNum,
  });

  const reclamations = clientIdNum
    ? (clientReclamationsQuery.data?.data || [])
    : (allReclamationsQuery.data?.data?.items || []);
  const totalCount = clientIdNum
    ? reclamations.length
    : (allReclamationsQuery.data?.data?.totalCount || 0);
  const totalPages = clientIdNum ? 1 : Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        title={clientIdNum ? `Réclamations du client #${clientIdNum}` : "Réclamations"}
        subtitle={clientIdNum ? "Réclamations de ce client spécifique" : "Gestion des réclamations clients"}
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Réclamations', path: '/responsable/reclamations' },
          ...(clientIdNum ? [{ label: `Client #${clientIdNum}` }] : []),
        ]}
        icon={
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg shadow-red-200">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
        }
        actions={
          clientIdNum ? (
            <Button
              variant="secondary"
              onClick={() => setSearchParams({})}
            >
              Voir toutes les réclamations
            </Button>
          ) : null
        }
      />

      {/* Filters - Only show when not filtering by client */}
      {!clientIdNum && (
        <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-blue-50/30 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <CardBody className="relative">
            <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                  </div>
                  <span className="text-lg font-semibold text-gray-700">Filtrer par statut</span>
                </div>
                <div className="relative">
                  <select
                    value={statut}
                    onChange={(e) => {
                      setStatut(e.target.value);
                      setPage(1);
                    }}
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md appearance-none min-w-[220px]"
                  >
                    <option value="">Tous les statuts</option>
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
              </div>
              <div className="flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 rounded-2xl shadow-sm border border-green-100">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-700">{totalCount}</div>
                  <div className="text-sm text-green-600 font-medium">réclamation(s)</div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      

      {/* Reclamations List */}
      <Card className="border-0 shadow-xl bg-white overflow-hidden">
        <div className="bg-gradient-to-r from-primary/5 to-accent/5 px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-md">
              <svg className="w-8 h-8  text-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                {clientIdNum ? `Réclamations du client #${clientIdNum}` : 'Liste des réclamations'}
              </h3>
              <p className="text-sm text-gray-600">
                {clientIdNum ? `${totalCount} réclamation(s) trouvée(s)` : 'Cliquez sur une réclamation pour voir les détails'}
              </p>
            </div>
          </div>
        </div>
        <CardBody className="p-0">
          {reclamations.length === 0 ? (
            <EmptyState
              title={clientIdNum ? "Aucune réclamation pour ce client" : "Aucune réclamation trouvée"}
              description={
                clientIdNum
                  ? "Ce client n'a pas encore fait de réclamations."
                  : "Il n'y a pas de réclamations correspondant à vos critères de recherche."
              }
              icon={
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shadow-lg">
                  <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
              }
            />
          ) : (
            <div className="divide-y divide-stroke">
              {reclamations.map((reclamation) => (
                <Link
                  key={reclamation.id}
                  to={`/responsable/reclamations/${reclamation.id}`}
                  className="group block p-6 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/30 transition-all duration-300 border-l-4 border-l-transparent hover:border-l-gradient-to-r hover:border-l-blue-500 hover:shadow-lg hover:-translate-y-0.5"
                >
                  <div className="flex items-start gap-5">
                    {/* Avatar avec numéro */}
                    <div className="flex-shrink-0">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                      <span className="text-white font-bold text-lg">#{reclamation.id}</span>
                    </div>
                    </div>

                    {/* Contenu principal */}
                    <div className="flex-1 min-w-0 space-y-3">
                      {/* En-tête avec nom et statut */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-bold text-gray-800 group-hover:text-blue-700 transition-colors duration-200">
                            {reclamation.clientPrenom} {reclamation.clientNom}
                          </h3>
                          <StatusBadge status={reclamation.statut} size="sm" />
                        </div>
                        <div className="text-sm text-gray-500 bg-gradient-to-r from-gray-100 to-gray-200 px-4 py-2 rounded-xl font-medium shadow-sm">
                          {formatDate(reclamation.dateCreation)}
                        </div>
                      </div>

                      {/* Article avec icône colorée */}
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center shadow-sm">
                          <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                          </svg>
                        </div>
                        <p className="text-sm font-semibold text-blue-700 truncate">
                          {reclamation.articleNom}
                        </p>
                      </div>

                      {/* Description avec icône */}
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shadow-sm mt-0.5">
                          <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                          </svg>
                        </div>
                        <p className="text-sm text-bodydark2 line-clamp-2 leading-relaxed">
                          {reclamation.description}
                        </p>
                      </div>

                      {/* Métadonnées avec icônes colorées */}
                      <div className="flex items-center gap-6 text-xs text-bodydark2">
                        <div className="flex items-center gap-1">
                        <div className="w-6 h-6 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center shadow-sm">
                          <svg className="w-3.5 h-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                          <span className="font-medium">Créée {formatDate(reclamation.dateCreation)}</span>
                        </div>

                        {reclamation.dateResolution && (
                          <div className="flex items-center gap-1">
                            <div className="w-6 h-6 rounded-xl bg-gradient-to-br from-emerald-100 to-green-100 flex items-center justify-center shadow-sm">
                              <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                            <span className="font-medium text-emerald-700">Résolue {formatDate(reclamation.dateResolution)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Flèche de navigation avec couleur */}
                    <div className="flex-shrink-0 self-center">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg group-hover:shadow-xl group-hover:scale-110">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && !clientIdNum && (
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

export default ReclamationsListPage;

