import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { interventionsApi } from '../../api/interventions';
import { articlesApi } from '../../api/articles';
import { reclamationsApi } from '../../api/reclamations';
import { articlesAchetesApi } from '../../api/articlesAchetes';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatCurrency } from '../../utils/formatters';
import {
  AddPieceUtiliseeDto,
  UpdatePieceUtiliseeDto,
  UpdateInterventionTechnicienDto,
  InterventionNoteDto,
  CreateInterventionNoteDto,
  UpdateInterventionNoteDto,
} from '../../types';
import { toast } from 'react-toastify';

const TechnicienInterventionDetails = () => {
  const { id } = useParams<{ id: string }>();
  const interventionId = parseInt(id || '0');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showAddPiece, setShowAddPiece] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editingPieceId, setEditingPieceId] = useState<number | null>(null);

  // Récupérer l'intervention
  const { data: intervention, isLoading } = useQuery({
    queryKey: ['intervention', interventionId],
    queryFn: () => interventionsApi.getInterventionById(interventionId),
    enabled: !!interventionId,
  });

  // Récupérer la réclamation pour obtenir l'articleAchatId
  const { data: reclamation } = useQuery({
    queryKey: ['reclamation', intervention?.data?.reclamationId],
    queryFn: () => reclamationsApi.getReclamationById(intervention!.data!.reclamationId),
    enabled: !!intervention?.data?.reclamationId,
  });

  // Récupérer l'article acheté pour obtenir l'articleId
  const { data: articleAchat } = useQuery({
    queryKey: ['article-achat', reclamation?.data?.articleAchatId],
    queryFn: () => articlesAchetesApi.getArticleAchatById(reclamation!.data!.articleAchatId),
    enabled: !!reclamation?.data?.articleAchatId,
  });

  // Récupérer les pièces détachées disponibles pour cet article
  const { data: piecesDetachees } = useQuery({
    queryKey: ['pieces-detachees', articleAchat?.data?.articleId],
    queryFn: () => articlesApi.getPiecesDetachees(articleAchat!.data!.articleId),
    enabled: showAddPiece && !!articleAchat?.data?.articleId,
  });

  // Récupérer les notes de l'intervention
  const { data: notes } = useQuery({
    queryKey: ['intervention-notes', interventionId],
    queryFn: () => interventionsApi.getInterventionNotes(interventionId),
    enabled: !!interventionId,
  });

  // Mutations
  const addPieceMutation = useMutation({
    mutationFn: (data: AddPieceUtiliseeDto) =>
      interventionsApi.addPieceUtilisee(interventionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention', interventionId] });
      toast.success('Pièce ajoutée avec succès');
      setShowAddPiece(false);
      resetPiece();
    },
    onError: () => {
      toast.error('Erreur lors de l\'ajout de la pièce');
    },
  });

  const updatePieceMutation = useMutation({
    mutationFn: ({ pieceUtiliseeId, data }: { pieceUtiliseeId: number; data: UpdatePieceUtiliseeDto }) =>
      interventionsApi.updatePieceUtilisee(pieceUtiliseeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention', interventionId] });
      toast.success('Pièce modifiée avec succès');
      setEditingPieceId(null);
    },
    onError: () => {
      toast.error('Erreur lors de la modification de la pièce');
    },
  });

  const deletePieceMutation = useMutation({
    mutationFn: (pieceUtiliseeId: number) =>
      interventionsApi.deletePieceUtilisee(pieceUtiliseeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention', interventionId] });
      toast.success('Pièce supprimée avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression de la pièce');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (data: UpdateInterventionTechnicienDto) =>
      interventionsApi.updateInterventionByTechnicien(interventionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention', interventionId] });
      queryClient.invalidateQueries({ queryKey: ['interventions', 'my-interventions'] });
      toast.success('Intervention mise à jour avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour');
    },
  });

  const addNoteMutation = useMutation({
    mutationFn: (data: CreateInterventionNoteDto) =>
      interventionsApi.addInterventionNote(interventionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention-notes', interventionId] });
      toast.success('Note ajoutée avec succès');
      setShowAddNote(false);
      resetNote();
    },
    onError: () => {
      toast.error('Erreur lors de l\'ajout de la note');
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: ({ noteId, data }: { noteId: number; data: UpdateInterventionNoteDto }) =>
      interventionsApi.updateInterventionNote(noteId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention-notes', interventionId] });
      toast.success('Note modifiée avec succès');
      setEditingNoteId(null);
      resetNote();
    },
    onError: () => {
      toast.error('Erreur lors de la modification de la note');
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: (noteId: number) =>
      interventionsApi.deleteInterventionNote(noteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention-notes', interventionId] });
      toast.success('Note supprimée avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression de la note');
    },
  });

  const {
    register: registerPiece,
    handleSubmit: handleSubmitPiece,
    setValue: setValuePiece,
    formState: { errors: errorsPiece },
    reset: resetPiece,
  } = useForm<AddPieceUtiliseeDto>();

  const {
    register: registerNote,
    handleSubmit: handleSubmitNote,
    setValue: setValueNote,
    formState: { errors: errorsNote },
    reset: resetNote,
  } = useForm<CreateInterventionNoteDto>();

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!intervention?.data) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-danger px-4 py-3 rounded-lg">
          Intervention non trouvée
        </div>
      </div>
    );
  }

  const interv = intervention.data;

  const onSubmitPiece = async (data: AddPieceUtiliseeDto) => {
    await addPieceMutation.mutateAsync(data);
  };

  const onSubmitNote = async (data: CreateInterventionNoteDto) => {
    await addNoteMutation.mutateAsync(data);
  };

  const onSubmitEditNote = async (data: CreateInterventionNoteDto) => {
    if (editingNoteId) {
      await updateNoteMutation.mutateAsync({ noteId: editingNoteId, data: { note: data.note } });
    }
  };

  const onSubmitEditPiece = async (data: AddPieceUtiliseeDto) => {
    if (editingPieceId) {
      await updatePieceMutation.mutateAsync({ pieceUtiliseeId: editingPieceId, data: { quantite: data.quantite } });
    }
  };

  const startEditingNote = (note: InterventionNoteDto) => {
    setEditingNoteId(note.id);
    setValueNote('note', note.note);
  };

  const cancelEditingNote = () => {
    setEditingNoteId(null);
    resetNote();
  };

  const handleDeleteNote = (noteId: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette note ?')) {
      deleteNoteMutation.mutate(noteId);
    }
  };

  const startEditingPiece = (pieceId: number, currentQuantite: number) => {
    setEditingPieceId(pieceId);
    setValuePiece('quantite', currentQuantite);
  };

  const cancelEditingPiece = () => {
    setEditingPieceId(null);
    resetPiece();
  };

  const handleDeletePiece = (pieceUtiliseeId: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette pièce ? Le stock sera remis à jour.')) {
      deletePieceMutation.mutate(pieceUtiliseeId);
    }
  };

  const handleStatusChange = (newStatus: string) => {
    const updateData: UpdateInterventionTechnicienDto = {
      statut: newStatus as any,
      commentairesTechnicien: interv.commentairesTechnicien,
    };
    updateStatusMutation.mutate(updateData);
  };

  // Vérifier si l'intervention est terminée ou annulée
  const isInterventionClosed = interv.statut === 'Terminee' || interv.statut === 'Annulee';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <PageHeader
          title={`Intervention #${interv.id}`}
          subtitle={<StatusBadge status={interv.statut} />}
          breadcrumb={[
            { label: 'Dashboard', path: '/technicien/dashboard' },
            { label: 'Mes interventions', path: '/technicien/interventions' },
            { label: `Intervention #${interv.id}` },
          ]}
          actions={
            <Button
              variant="secondary"
              className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border-0 p-3"
              onClick={() => navigate('/technicien/interventions')}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Informations principales modernisées */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                Informations de l'intervention
              </h3>
            </div>
            <div className="p-6">
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
                  <dt className="text-sm font-semibold text-blue-800 uppercase tracking-wide">Date</dt>
                  <dd className="mt-2 text-lg font-bold text-blue-900">{formatDate(interv.dateIntervention)}</dd>
                </div>
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-100">
                  <dt className="text-sm font-semibold text-purple-800 uppercase tracking-wide">Statut</dt>
                  <dd className="mt-2">
                    <StatusBadge status={interv.statut} />
                  </dd>
                </div>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-100">
                  <dt className="text-sm font-semibold text-green-800 uppercase tracking-wide">Technicien</dt>
                  <dd className="mt-2 text-lg font-bold text-green-900">{interv.technicienNom}</dd>
                </div>
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-xl border border-amber-100">
                  <dt className="text-sm font-semibold text-amber-800 uppercase tracking-wide">Montant total</dt>
                  <dd className="mt-2 text-lg font-bold text-amber-900">{formatCurrency(interv.montantTotal)}</dd>
                </div>
                {interv.commentaire && (
                  <div className="md:col-span-2 bg-gradient-to-r from-gray-50 to-slate-50 p-4 rounded-xl border border-gray-100">
                    <dt className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Commentaire client</dt>
                    <dd className="mt-2 text-gray-900 leading-relaxed">{interv.commentaire}</dd>
                  </div>
                )}
                {interv.commentairesTechnicien && (
                  <div className="md:col-span-2 bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-xl border border-indigo-100">
                    <dt className="text-sm font-semibold text-indigo-800 uppercase tracking-wide">Mes notes</dt>
                    <dd className="mt-2 text-indigo-900 italic leading-relaxed">{interv.commentairesTechnicien}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* Actions de statut modernisées */}
          {!isInterventionClosed && (
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 hover:shadow-2xl">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  Actions disponibles
                </h3>
              </div>
              <div className="p-6">
                <div className="flex gap-4 flex-wrap">
                  {interv.statut === 'Planifiee' && (
                    <Button
                      className="text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0 px-6 py-3"
                      onClick={() => handleStatusChange('EnCours')}
                      disabled={updateStatusMutation.isPending}
                      loading={updateStatusMutation.isPending}
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.586a1 1 0 01.707.293l.707.707A1 1 0 0012.414 11H15m-3-3h3m-3 3v3m0-3h3m-6 0v3m0-3H9" />
                      </svg>
                      Commencer l'intervention
                    </Button>
                  )}
                  {interv.statut === 'EnCours' && (
                    <>
                      <Button
                        className="text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 border-0 px-6 py-3"
                        onClick={() => handleStatusChange('Annulee')}
                        disabled={updateStatusMutation.isPending}
                        loading={updateStatusMutation.isPending}
                      >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Annuler
                      </Button>
                      <Button
                        className="text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-0 px-6 py-3"
                        onClick={() => handleStatusChange('Terminee')}
                        disabled={updateStatusMutation.isPending}
                        loading={updateStatusMutation.isPending}
                      >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Marquer comme terminée
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Pièces utilisées modernisées */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  Pièces utilisées
                </h3>
                {!isInterventionClosed && (
                  <Button
                    className="text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0 px-4 py-2"
                    size="sm"
                    onClick={() => setShowAddPiece(!showAddPiece)}
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Ajouter
                  </Button>
                )}
              </div>
            </div>
            <div className="p-6">
              {!isInterventionClosed && showAddPiece && (
                <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                  <form onSubmit={handleSubmitPiece(onSubmitPiece)} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-blue-800 mb-2">
                        Pièce détachée
                      </label>
                      <select
                        {...registerPiece('pieceDetacheeId', {
                          required: 'Pièce requise',
                          valueAsNumber: true,
                        })}
                        className="w-full px-4 py-3 border border-blue-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      >
                        <option value="">Sélectionner une pièce</option>
                        {piecesDetachees?.data?.map((piece) => (
                          <option key={piece.id} value={piece.id}>
                            {piece.nom} - {piece.reference} ({formatCurrency(piece.prix)}) - Stock: {piece.stock}
                          </option>
                        ))}
                      </select>
                      {(!piecesDetachees?.data || piecesDetachees.data.length === 0) && (
                        <p className="mt-2 text-sm text-amber-600">
                          Aucune pièce détachée disponible pour cet article
                        </p>
                      )}
                      {errorsPiece.pieceDetacheeId && (
                        <p className="mt-2 text-sm text-red-600">
                          {errorsPiece.pieceDetacheeId.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-blue-800 mb-2">
                        Quantité
                      </label>
                      <input
                        type="number"
                        min="1"
                        {...registerPiece('quantite', {
                          required: 'Quantité requise',
                          valueAsNumber: true,
                          min: { value: 1, message: 'Quantité minimum: 1' },
                        })}
                        className="w-full px-4 py-3 border border-blue-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      />
                      {errorsPiece.quantite && (
                        <p className="mt-2 text-sm text-red-600">
                          {errorsPiece.quantite.message}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-3">
                      <Button
                        type="submit"
                        size="sm"
                        className="text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0 px-6 py-2"
                        disabled={addPieceMutation.isPending}
                        loading={addPieceMutation.isPending}
                      >
                        Ajouter
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="text-gray-700 font-semibold shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 rounded-xl bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 border border-gray-300 px-6 py-2"
                        onClick={() => {
                          setShowAddPiece(false);
                          resetPiece();
                        }}
                      >
                        Annuler
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {interv.piecesUtilisees && interv.piecesUtilisees.length > 0 ? (
                <div className="space-y-3">
                  {interv.piecesUtilisees.map((piece) => (
                    <div key={piece.id} className="p-3 bg-gray-2 rounded-lg">
                      {editingPieceId === piece.id ? (
                        // Mode édition
                        <form onSubmit={handleSubmitPiece(onSubmitEditPiece)} className="space-y-3">
                          <div>
                            <p className="text-sm font-medium text-black mb-2">{piece.pieceNom}</p>
                            <p className="text-sm text-bodydark2 mb-3">Ref: {piece.pieceReference}</p>
                            <label className="form-label text-sm">
                              Modifier la quantité
                            </label>
                            <input
                              type="number"
                              min="1"
                              {...registerPiece('quantite', {
                                required: 'Quantité requise',
                                valueAsNumber: true,
                                min: { value: 1, message: 'Quantité minimum: 1' },
                              })}
                              className="form-input"
                            />
                            {errorsPiece.quantite && (
                              <p className="mt-1 text-sm text-danger">
                                {errorsPiece.quantite.message}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="submit"
                              size="sm"
                              disabled={updatePieceMutation.isPending}
                              loading={updatePieceMutation.isPending}
                            >
                              Sauvegarder
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={cancelEditingPiece}
                            >
                              Annuler
                            </Button>
                          </div>
                        </form>
                      ) : (
                        // Mode affichage
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-sm font-medium text-black">{piece.pieceNom}</p>
                            <p className="text-sm text-bodydark2">Ref: {piece.pieceReference}</p>
                            <div className="mt-2 flex justify-between">
                              <p className="text-sm text-bodydark2">Quantité: {piece.quantite}</p>
                              <p className="text-sm font-medium text-black ml-4">
                                {formatCurrency(piece.sousTotal)}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 border-blue-300 hover:border-blue-400"
                              onClick={() => startEditingPiece(piece.id, piece.quantite)}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </Button>
                            <Button
                              type="button"
                              variant="danger"
                              size="sm"
                              className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 border-red-300 hover:border-red-400"
                              onClick={() => handleDeletePiece(piece.id)}
                              disabled={deletePieceMutation.isPending}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="p-4 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <p className="text-gray-500 text-lg">Aucune pièce utilisée</p>
                </div>
              )}
            </div>
          </div>

          {/* Notes/Historique modernisées */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-teal-500 to-cyan-600 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  Historique des notes
                </h3>
                <Button
                  className="text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0 px-4 py-2"
                  size="sm"
                  onClick={() => setShowAddNote(!showAddNote)}
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Ajouter une note
                </Button>
              </div>
            </div>
            <div className="p-6">
              {showAddNote && (
                <div className="mb-6 p-6 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl border border-teal-200">
                  <form onSubmit={handleSubmitNote(onSubmitNote)} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-teal-800 mb-2">
                        Note
                      </label>
                      <textarea
                        {...registerNote('note', {
                          required: 'Note requise',
                          minLength: { value: 10, message: 'Minimum 10 caractères' },
                        })}
                        rows={4}
                        className="w-full px-4 py-3 border border-teal-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white resize-none"
                        placeholder="Ajouter une note sur l'intervention..."
                      />
                      {errorsNote.note && (
                        <p className="mt-2 text-sm text-red-600">
                          {errorsNote.note.message}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-3">
                      <Button
                        type="submit"
                        size="sm"
                        className="text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0 px-6 py-2"
                        disabled={addNoteMutation.isPending}
                        loading={addNoteMutation.isPending}
                      >
                        Ajouter
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="text-gray-700 font-semibold shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 rounded-xl bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 border border-gray-300 px-6 py-2"
                        onClick={() => {
                          setShowAddNote(false);
                          resetNote();
                        }}
                      >
                        Annuler
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {notes?.data && notes.data.length > 0 ? (
                <div className="space-y-4">
                  {notes.data.map((note: InterventionNoteDto) => (
                    <div key={note.id} className="p-4 bg-gray-2 rounded-lg">
                      {editingNoteId === note.id ? (
                        // Mode édition
                        <form onSubmit={handleSubmitNote(onSubmitEditNote)} className="space-y-3">
                          <div>
                            <label className="form-label text-sm">
                              Modifier la note
                            </label>
                            <textarea
                              {...registerNote('note', {
                                required: 'Note requise',
                                minLength: { value: 10, message: 'Minimum 10 caractères' },
                              })}
                              rows={3}
                              className="form-textarea"
                            />
                            {errorsNote.note && (
                              <p className="mt-1 text-sm text-danger">
                                {errorsNote.note.message}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="submit"
                              size="sm"
                              disabled={updateNoteMutation.isPending}
                              loading={updateNoteMutation.isPending}
                            >
                              Sauvegarder
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={cancelEditingNote}
                            >
                              Annuler
                            </Button>
                          </div>
                        </form>
                      ) : (
                        // Mode affichage
                        <>
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{note.createdBy}</p>
                              <p className="text-xs text-gray-500">Créé le {formatDate(note.createdAt)}</p>
                              {note.modifiedAt && (
                                <p className="text-xs text-gray-500">Modifié le {formatDate(note.modifiedAt)} par {note.modifiedBy}</p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 border-blue-300 hover:border-blue-400"
                                onClick={() => startEditingNote(note)}
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </Button>
                              <Button
                                type="button"
                                variant="danger"
                                size="sm"
                                className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 border-red-300 hover:border-red-400"
                                onClick={() => handleDeleteNote(note.id)}
                                disabled={deleteNoteMutation.isPending}
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </Button>
                            </div>
                          </div>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">{note.note}</p>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="p-4 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  <p className="text-gray-500 text-lg">Aucune note</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Informations supplémentaires modernisées */}
        <div className="space-y-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                Résumé financier
              </h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                  <span className="text-sm font-semibold text-blue-800">Main d'œuvre:</span>
                  <span className="text-lg font-bold text-blue-900">
                    {formatCurrency(interv.coutMainOeuvre || interv.montantMainOeuvre || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
                  <span className="text-sm font-semibold text-green-800">Pièces:</span>
                  <span className="text-lg font-bold text-green-900">
                    {formatCurrency(
                      interv.piecesUtilisees?.reduce((sum, piece) => sum + piece.sousTotal, 0) || 0
                    )}
                  </span>
                </div>
                <div className="border-t-2 border-gray-200 pt-4">
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200">
                    <span className="text-lg font-bold text-amber-800">Total:</span>
                    <span className="text-xl font-bold text-amber-900">
                      {formatCurrency(interv.montantTotal)}
                    </span>
                  </div>
                </div>
              </div>
        </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechnicienInterventionDetails;
