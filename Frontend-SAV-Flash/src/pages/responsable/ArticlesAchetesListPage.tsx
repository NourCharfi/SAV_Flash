import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { articlesAchetesApi } from '../../api/articlesAchetes';
import { clientsApi } from '../../api/clients';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { toast } from 'react-toastify';
import { formatDate } from '../../utils/formatters';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

const ArticlesAchetesListPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [clientId, setClientId] = useState<number | undefined>(undefined);
  const [sousGarantie, setSousGarantie] = useState<boolean | undefined>(undefined);
  const pageSize = 10;

  const { data: articles, isLoading } = useQuery({
    queryKey: ['articles-vendues', page, clientId, sousGarantie],
    queryFn: () =>
      articlesAchetesApi.getAllArticlesAchates(page, pageSize, clientId, sousGarantie),
  });

  const { data: clients } = useQuery({
    queryKey: ['clients', 'all'],
    queryFn: () => clientsApi.getAllClients(1, 100),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => articlesAchetesApi.deleteArticleAchat(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles-vendues'] });
      toast.success('Article acheté supprimé avec succès');
    },
  });

  const handleDelete = async (id: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet article acheté ?')) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (error) {
        console.error('Error deleting article achat:', error);
      }
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  const articlesList = articles?.data || [];
  const totalPages = Math.ceil((articles?.data?.length || 0) / pageSize);

  return (
    <>
      <PageHeader
        title="Articles vendus"
        subtitle="Gestion des articles achetés par les clients"
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Articles vendus' }
        ]}
        icon={
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
        }
      />

      {/* Filters */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 shadow-lg mb-6">
        <CardBody className="py-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <label className="text-sm font-semibold text-gray-700">Client</label>
              </div>
              <select
                value={clientId || ''}
                onChange={(e) => {
                  setClientId(e.target.value ? parseInt(e.target.value) : undefined);
                  setPage(1);
                }}
                className="form-select pr-10 min-w-full bg-white border-blue-300 focus:border-blue-500 focus:ring-blue-500 text-gray-700 font-medium"
              >
                <option value="">Tous les clients</option>
                {clients?.data?.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.prenom} {client.nom}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <label className="text-sm font-semibold text-gray-700">Garantie</label>
              </div>
              <select
                value={sousGarantie === undefined ? '' : sousGarantie.toString()}
                onChange={(e) => {
                  setSousGarantie(e.target.value === '' ? undefined : e.target.value === 'true');
                  setPage(1);
                }}
                className="form-select pr-10 min-w-full bg-white border-green-300 focus:border-green-500 focus:ring-green-500 text-gray-700 font-medium"
              >
                <option value="">Tous</option>
                <option value="true">✅ Sous garantie</option>
                <option value="false">❌ Hors garantie</option>
              </select>
            </div>
            <div className="flex items-end">
              <div className="flex items-center gap-3 text-sm text-blue-700 font-semibold bg-blue-100 px-4 py-3 rounded-full shadow-sm">
                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <span>{articlesList.length} article(s)</span>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody className="p-0">
          {articlesList.length > 0 ? (
            <div className="divide-y divide-stroke">
              {articlesList.map((article) => (
                <div key={article.id} className="p-6 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900 mb-1">{article.articleNom}</h3>
                          <p className="text-sm text-blue-600 font-medium">Réf: {article.articleReference}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-gray-600 ml-16">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full bg-gray-500/10 flex items-center justify-center">
                            <svg className="w-3 h-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                          </div>
                          <span className="font-medium">N° série: <span className="text-gray-900">{article.numeroSerie}</span></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center">
                            <svg className="w-3 h-3 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <span className="font-medium">Acheté le <span className="text-gray-900">{formatDate(article.dateAchat)}</span></span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold shadow-sm ${
                        article.sousGarantie
                          ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200'
                          : 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200'
                      }`}>
                        <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                          article.sousGarantie ? 'bg-green-500' : 'bg-red-500'
                        }`}></span>
                        {article.sousGarantie ? 'Sous garantie' : 'Hors garantie'}
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => navigate(`/responsable/articles-vendues/${article.id}`)}
                          className="p-3 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 hover:from-blue-100 hover:to-indigo-100 transition-all duration-200 transform hover:scale-110 shadow-md hover:shadow-lg border border-blue-200"
                          title="Voir les détails"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        <button
                          onClick={(e) => handleDelete(article.id, e)}
                          disabled={deleteMutation.isPending}
                          className="p-3 rounded-full bg-gradient-to-r from-red-50 to-pink-50 text-red-600 hover:from-red-100 hover:to-pink-100 transition-all duration-200 transform hover:scale-110 shadow-md hover:shadow-lg border border-red-200"
                          title="Supprimer"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Aucun article vendu"
              description="Aucun article vendu ne correspond à vos critères de recherche"
              icon={
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
              }
            />
          )}
        </CardBody>
      </Card>

      {totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </>
  );
};

export default ArticlesAchetesListPage;

