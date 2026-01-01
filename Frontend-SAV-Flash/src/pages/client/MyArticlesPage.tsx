import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { articlesAchetesApi } from '../../api/articlesAchetes';
import { articlesApi } from '../../api/articles';
import { clientsApi } from '../../api/clients';
import { CreateArticleAchatDto, UpdateArticleAchatDto, ArticleAchatDto } from '../../types';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { toast } from 'react-toastify';
import { formatDate } from '../../utils/formatters';

const MyArticlesPage = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState<ArticleAchatDto | null>(null);
  const queryClient = useQueryClient();

  // Check if client profile exists
  const { data: clientProfile} = useQuery({
    queryKey: ['client-profile'],
    queryFn: () => clientsApi.getMyProfile(),
  });

  const { data: articles } = useQuery({
    queryKey: ['my-articles'],
    queryFn: () => articlesAchetesApi.getMyArticles(),
    enabled: !!clientProfile?.data,
  });

  const { data: availableArticles } = useQuery({
    queryKey: ['articles'],
    queryFn: () => articlesApi.getArticles(1, 100),
    enabled: showAddForm,
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateArticleAchatDto) => articlesAchetesApi.createArticleAchat(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-articles'] });
      toast.success('Article enregistré avec succès');
      setShowAddForm(false);
      setEditingArticle(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateArticleAchatDto }) => articlesAchetesApi.updateMyArticleAchat(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-articles'] });
      toast.success('Article modifié avec succès');
      setShowAddForm(false);
      setEditingArticle(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => articlesAchetesApi.deleteMyArticleAchat(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-articles'] });
      toast.success('Article supprimé avec succès');
    },
    onError: (error) => {
      toast.error('Erreur lors de la suppression de l\'article');
      console.error('Delete error:', error);
    },
  });

  const handleDelete = (article: ArticleAchatDto) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'article "${article.articleNom}" ?`)) {
      deleteMutation.mutate(article.id);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    setError,
  } = useForm<CreateArticleAchatDto>();


  // If no profile, show message to create profile first
  if (!clientProfile?.data) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Mes achats"
          subtitle="Gérez vos articles et vérifiez leur garantie"
          breadcrumb={[
            { label: 'Dashboard' },
            { label: 'Mes articles' },
          ]}
        />
        <Card>
          <CardBody>
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-warning/10 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-black mb-2">Profil requis</h3>
              <p className="text-bodydark2 text-center max-w-md mb-6">
                Vous devez d'abord créer votre profil client avant de pouvoir ajouter des articles.
              </p>
              <Link to="/client/profile">
                <Button variant="primary">
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Créer mon profil
                </Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  const startEditing = (article: ArticleAchatDto) => {
    setEditingArticle(article);
    setValue('articleId', article.articleId);
    setValue('numeroSerie', article.numeroSerie);
    setValue('numeroFacture', article.numeroFacture || '');
    setValue('dateAchat', article.dateAchat.split('T')[0]);
    setShowAddForm(true);
  };

  const cancelEdit = () => {
    setEditingArticle(null);
    setShowAddForm(false);
    reset();
  };

  const onSubmit = async (data: CreateArticleAchatDto) => {
    try {
      if (editingArticle) {
        const updateData: UpdateArticleAchatDto = {
          dateAchat: data.dateAchat,
          numeroSerie: data.numeroSerie,
          numeroFacture: data.numeroFacture,
          dureeGarantieJours: 365, // Default or from article
        };
        await updateMutation.mutateAsync({ id: editingArticle.id, data: updateData });
      } else {
        await createMutation.mutateAsync(data);
      }
      reset();
    } catch (error: any) {
      console.error('Error saving article:', error);

      // Vérifier si c'est une erreur de facture
      const errorMessage = error?.response?.data?.message || error?.message || '';
      if (errorMessage.includes("facture") || errorMessage.includes("n'existe pas")) {
        setError('numeroFacture', {
          type: 'manual',
          message: 'Ce numéro de facture n\'existe pas dans le système'
        });
      } else {
        toast.error('Erreur lors de l\'enregistrement: ' + errorMessage);
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mes achats"
        subtitle="Gérez vos articles et vérifiez leur garantie"
        icon={
          <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
        }
        breadcrumb={[
          { label: 'Dashboard', path: '/client' },
          { label: 'Mes articles' },
        ]}
        actions={
          <Button
            variant={showAddForm ? 'outline' : 'primary'}
            onClick={() => editingArticle ? cancelEdit() : setShowAddForm(!showAddForm)}
          >
            {showAddForm ? (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Annuler
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Ajouter un article
              </>
            )}
          </Button>
        }
      />

      {/* Add Form */}
      {showAddForm && (
        <Card>
          <CardHeader title={editingArticle ? "Modifier l'article" : "Ajouter un article acheté"} />
          <CardBody>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {!editingArticle && (
                  <div>
                    <label htmlFor="articleId" className="form-label">
                      Article
                    </label>
                    <select
                      {...register('articleId', { required: !editingArticle && 'Article requis', valueAsNumber: true })}
                      className="form-select"
                      disabled={!!editingArticle}
                    >
                      <option value="">Sélectionner un article</option>
                      {availableArticles?.data?.items.map((article) => (
                        <option key={article.id} value={article.id}>
                          {article.nom} - {article.reference}
                        </option>
                      ))}
                    </select>
                    {errors.articleId && (
                      <p className="mt-1 text-sm text-danger">{errors.articleId.message}</p>
                    )}
                  </div>
                )}

                <div>
                  <label htmlFor="numeroSerie" className="form-label">
                    Numéro de série
                  </label>
                  <input
                    {...register('numeroSerie', { required: 'Numéro de série requis' })}
                    type="text"
                    className="form-input"
                    placeholder="SN-XXXXXXXXXX"
                  />
                  {errors.numeroSerie && (
                    <p className="mt-1 text-sm text-danger">{errors.numeroSerie.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="dateAchat" className="form-label">
                    Date d'achat
                  </label>
                  <input
                    {...register('dateAchat', { required: "Date d'achat requise" })}
                    type="date"
                    className="form-input"
                  />
                  {errors.dateAchat && (
                    <p className="mt-1 text-sm text-danger">{errors.dateAchat.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="numeroFacture" className="form-label">
                    Numéro de facture <span className="text-danger">*</span>
                  </label>
                  <input
                    {...register('numeroFacture', { required: 'Numéro de facture requis' })}
                    type="text"
                    className="form-input"
                    placeholder="FAC-XXXXXXXXXX"
                  />
                  {errors.numeroFacture && (
                    <p className="mt-1 text-sm text-danger">{errors.numeroFacture.message}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-stroke">
                <Button
                  type="submit"
                  variant="primary"
                  loading={createMutation.isPending || updateMutation.isPending}
                >
                  {editingArticle ? 'Modifier l\'article' : 'Enregistrer l\'article'}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Liste des articles Modernisée */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-slate-500 to-gray-600 p-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            Mes articles ({articles?.data?.length || 0})
          </h2>
        </div>

        <div className="p-8">
          {articles?.data?.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 mb-6">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Aucun article enregistré</h3>
              <p className="text-gray-600 mb-6">Ajoutez votre premier article pour commencer à gérer vos garanties.</p>
              <Button
                variant="primary"
                onClick={() => setShowAddForm(true)}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Ajouter un article
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {articles?.data?.map((article) => (
                <div key={article.id} className="bg-gradient-to-r from-white to-gray-50 border border-gray-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.01]">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                        <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-lg font-bold text-gray-800 mb-1">
                              {article.articleNom}
                            </h3>
                            <p className="text-sm text-gray-600 font-medium">
                              Référence: {article.articleReference}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${
                              article.sousGarantie
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-red-100 text-red-800 border border-red-200'
                            }`}>
                              <span className={`w-2 h-2 rounded-full ${article.sousGarantie ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                              {article.sousGarantie ? 'Sous garantie' : 'Hors garantie'}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <div className="p-2 bg-emerald-100 rounded-lg">
                              <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                              </svg>
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">N° Série</div>
                              <div className="text-gray-600">{article.numeroSerie}</div>
                            </div>
                          </div>

                          {article.numeroFacture && (
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                              <div className="p-2 bg-purple-100 rounded-lg">
                                <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                              </div>
                              <div>
                                <div className="font-medium text-gray-800">N° Facture</div>
                                <div className="text-gray-600">{article.numeroFacture}</div>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <div className="p-2 bg-amber-100 rounded-lg">
                              <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">Date d'achat</div>
                              <div className="text-gray-600">{formatDate(article.dateAchat)}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                              <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">Garantie</div>
                              <div className={`font-semibold ${article.sousGarantie ? 'text-emerald-600' : 'text-red-600'}`}>
                                {article.sousGarantie ? 'Active' : 'Expirée'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="ml-6 flex items-center gap-3 flex-shrink-0">
                      <button
                        onClick={() => startEditing(article)}
                        className="p-3 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-xl transition-all duration-200 transform hover:scale-110"
                        title="Modifier l'article"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(article)}
                        disabled={deleteMutation.isPending}
                        className="p-3 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-xl transition-all duration-200 transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Supprimer l'article"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyArticlesPage;

