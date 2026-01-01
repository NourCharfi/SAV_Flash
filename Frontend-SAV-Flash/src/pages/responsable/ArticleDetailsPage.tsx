import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { articlesApi } from '../../api/articles';
import { CreatePieceDetacheeDto } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

const ArticleDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const articleId = parseInt(id || '0');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showAddPiece, setShowAddPiece] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => articlesApi.deleteArticle(articleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      toast.success('Article supprimé avec succès');
      navigate('/responsable/articles');
    },
  });

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
      try {
        await deleteMutation.mutateAsync();
      } catch (error) {
        console.error('Error deleting article:', error);
      }
    }
  };

  const { data: article } = useQuery({
    queryKey: ['article', articleId],
    queryFn: () => articlesApi.getArticleById(articleId),
    enabled: !!articleId,
  });

  const { data: pieces } = useQuery({
    queryKey: ['pieces', articleId],
    queryFn: () => articlesApi.getPiecesDetachees(articleId),
    enabled: !!articleId,
  });

  const createPieceMutation = useMutation({
    mutationFn: (data: CreatePieceDetacheeDto) => articlesApi.createPieceDetachee(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pieces', articleId] });
      toast.success('Pièce détachée créée avec succès');
      setShowAddPiece(false);
      resetPiece();
    },
  });

  const {
    register: registerPiece,
    handleSubmit: handleSubmitPiece,
    formState: { errors: errorsPiece },
    reset: resetPiece,
  } = useForm<CreatePieceDetacheeDto>({
    defaultValues: {
      articleId: articleId,
    },
  });

 

  if (!article?.data) {
    return (
      <>
        <PageHeader
          title="Article non trouvé"
          breadcrumb={[
            { label: 'Dashboard', path: '/responsable' },
            { label: 'Articles', path: '/responsable/articles' },
            { label: 'Détails' }
          ]}
          icon={
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
          }
        />
        <Card className="group relative overflow-hidden bg-gradient-to-br from-red-50 to-pink-50/30 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <CardBody className="relative">
            <div className="bg-gradient-to-r from-red-50 to-pink-50 p-6 rounded-2xl border border-red-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-red-800">Article non trouvé</h3>
              </div>
              <p className="text-red-700">L'article demandé n'existe pas ou a été supprimé.</p>
            </div>
          </CardBody>
        </Card>
      </>
    );
  }

  const articleData = article.data;

  const onSubmitPiece = async (data: CreatePieceDetacheeDto) => {
    try {
      await createPieceMutation.mutateAsync({ ...data, articleId });
    } catch (error) {
      console.error('Error creating piece:', error);
    }
  };

  return (
    <>
      <PageHeader
        title={articleData.nom}
        subtitle={`Référence: ${articleData.reference}`}
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Articles', path: '/responsable/articles' },
          { label: articleData.nom }
        ]}
        icon={
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
        }
        actions={
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => navigate('/responsable/articles')}
              className="px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:bg-gray-50 border-gray-300"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Retour
              </div>
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate(`/responsable/articles/${articleId}/edit`)}
              className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 border-2 border-emerald-400"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Modifier
              </div>
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={deleteMutation.isPending}
              className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 border-2 border-red-400"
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-emerald-50/30 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/5 px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Informations de l'article</h3>
                <p className="text-sm text-gray-600">Détails et spécifications</p>
              </div>
            </div>
          </div>
          <CardBody className="relative">
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-blue-600 uppercase tracking-wider">Référence</p>
                  <p className="text-xl font-bold text-blue-800">{articleData.reference}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-100">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-purple-600 uppercase tracking-wider">Catégorie</p>
                    <p className="text-lg font-semibold text-purple-800">{articleData.category.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-md">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-green-600 uppercase tracking-wider">Prix de vente</p>
                    <p className="text-2xl font-bold text-green-800">{formatCurrency(articleData.prixVente)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-100">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-md">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-amber-600 uppercase tracking-wider">Garantie</p>
                    <p className="text-lg font-semibold text-amber-800">{articleData.dureeGarantie} mois</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl border border-gray-100">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-500 to-slate-500 flex items-center justify-center shadow-md">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 uppercase tracking-wider">Date de création</p>
                    <p className="text-lg font-semibold text-gray-800">{formatDate(articleData.createdAt)}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-blue-50/30 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="bg-gradient-to-r from-blue-500/5 to-indigo-500/5 px-6 py-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">Pièces détachées</h3>
                  <p className="text-sm text-gray-600">Composants et pièces de rechange</p>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowAddPiece(!showAddPiece)}
                className="px-4 py-2 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-2 border-blue-400"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  {showAddPiece ? 'Annuler' : 'Ajouter une pièce'}
                </div>
              </Button>
            </div>
          </div>
          <CardBody className="relative p-0">
            {showAddPiece && (
              <div className="p-6 border-b border-gray-100">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-semibold text-blue-800">Ajouter une pièce détachée</h4>
                  </div>

                  <form onSubmit={handleSubmitPiece(onSubmitPiece)} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="nom" className="block text-sm font-semibold text-blue-700 uppercase tracking-wider">
                          Nom *
                        </label>
                        <input
                          {...registerPiece('nom', { required: 'Nom requis' })}
                          type="text"
                          className="w-full rounded-xl border-2 border-blue-200 bg-white py-3 px-4 font-medium outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 hover:border-blue-300 text-black shadow-sm"
                        />
                        {errorsPiece.nom && (
                          <p className="mt-1 text-sm text-red-600 font-medium">{errorsPiece.nom.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="reference" className="block text-sm font-semibold text-blue-700 uppercase tracking-wider">
                          Référence *
                        </label>
                        <input
                          {...registerPiece('reference', { required: 'Référence requise' })}
                          type="text"
                          className="w-full rounded-xl border-2 border-blue-200 bg-white py-3 px-4 font-medium outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 hover:border-blue-300 text-black shadow-sm"
                        />
                        {errorsPiece.reference && (
                          <p className="mt-1 text-sm text-red-600 font-medium">{errorsPiece.reference.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="prix" className="block text-sm font-semibold text-blue-700 uppercase tracking-wider">
                          Prix ($) *
                        </label>
                        <input
                          {...registerPiece('prix', {
                            required: 'Prix requis',
                            min: { value: 0, message: 'Le prix doit être positif' },
                            valueAsNumber: true,
                          })}
                          type="number"
                          step="0.01"
                          className="w-full rounded-xl border-2 border-blue-200 bg-white py-3 px-4 font-medium outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 hover:border-blue-300 text-black shadow-sm"
                        />
                        {errorsPiece.prix && (
                          <p className="mt-1 text-sm text-red-600 font-medium">{errorsPiece.prix.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="stock" className="block text-sm font-semibold text-blue-700 uppercase tracking-wider">
                          Stock *
                        </label>
                        <input
                          {...registerPiece('stock', {
                            required: 'Stock requis',
                            min: { value: 0, message: 'Le stock doit être positif' },
                            valueAsNumber: true,
                          })}
                          type="number"
                          className="w-full rounded-xl border-2 border-blue-200 bg-white py-3 px-4 font-medium outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 hover:border-blue-300 text-black shadow-sm"
                        />
                        {errorsPiece.stock && (
                          <p className="mt-1 text-sm text-red-600 font-medium">{errorsPiece.stock.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowAddPiece(false);
                          resetPiece();
                        }}
                        className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg border-2 border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50"
                      >
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Annuler
                        </div>
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        loading={createPieceMutation.isPending}
                        className="px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-2 border-blue-400"
                      >
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          {createPieceMutation.isPending ? 'Création...' : 'Créer la pièce'}
                        </div>
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="p-6">
              {pieces?.data && pieces.data.length > 0 ? (
                <div className="space-y-4">
                  {pieces.data.map((piece) => (
                    <div key={piece.id} className="group relative p-5 bg-gradient-to-r from-white to-blue-50/30 rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all duration-300">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                          </svg>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="text-lg font-bold text-gray-800 group-hover:text-blue-700 transition-colors duration-200">{piece.nom}</h4>
                              <p className="text-sm text-gray-600 font-medium">Ref: {piece.reference}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-green-700">{formatCurrency(piece.prix)}</p>
                              <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm border ${
                                piece.stock > 0
                                  ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200'
                                  : 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border-red-200'
                              }`}>
                                <div className={`w-2 h-2 rounded-full mr-2 animate-pulse ${
                                  piece.stock > 0 ? 'bg-green-500' : 'bg-red-500'
                                }`} />
                                Stock: {piece.stock}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Aucune pièce détachée"
                  description="Ajoutez des pièces détachées pour cet article"
                  icon={
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  }
                  action={
                    <Button
                      variant="primary"
                      onClick={() => setShowAddPiece(true)}
                      className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Ajouter une pièce
                    </Button>
                  }
                />
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    </>
  );
};

export default ArticleDetailsPage;

