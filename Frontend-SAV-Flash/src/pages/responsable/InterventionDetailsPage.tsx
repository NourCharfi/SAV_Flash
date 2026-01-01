import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { interventionsApi } from '../../api/interventions';
import { articlesApi } from '../../api/articles';
import { techniciensApi } from '../../api/techniciens';
import { reclamationsApi } from '../../api/reclamations';
import { articlesAchetesApi } from '../../api/articlesAchetes';
import { pdfApi } from '../../api/newFeatures';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatCurrency } from '../../utils/formatters';
import {
  UpdateInterventionStatutDto,
  AddPieceUtiliseeDto,
  AssignTechnicienDto,
} from '../../types';
import { toast } from 'react-toastify';

const InterventionDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const interventionId = parseInt(id || '0');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showAddPiece, setShowAddPiece] = useState(false);
  const [showChangeStatus, setShowChangeStatus] = useState(false);
  const [showAssignTechnicien, setShowAssignTechnicien] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const { data: intervention } = useQuery({
    queryKey: ['intervention', interventionId],
    queryFn: () => interventionsApi.getInterventionById(interventionId),
    enabled: !!interventionId,
  });

  // Get the reclamation to find the article
  const { data: reclamation } = useQuery({
    queryKey: ['reclamation', intervention?.data?.reclamationId],
    queryFn: () => reclamationsApi.getReclamationById(intervention!.data!.reclamationId),
    enabled: !!intervention?.data?.reclamationId,
  });

  // Get the article achat to find the article ID
  const { data: articleAchat } = useQuery({
    queryKey: ['article-achat', reclamation?.data?.articleAchatId],
    queryFn: () => articlesAchetesApi.getArticleAchatById(reclamation!.data!.articleAchatId),
    enabled: !!reclamation?.data?.articleAchatId,
  });

  const { data: facture } = useQuery({
    queryKey: ['facture', interventionId],
    queryFn: () => interventionsApi.genererFacture(interventionId),
    enabled: !!interventionId && intervention?.data?.statut === 'Terminee',
  });

  // Fetch pieces from the specific article
  const { data: piecesDetachees } = useQuery({
    queryKey: ['pieces-detachees', articleAchat?.data?.articleId],
    queryFn: () => articlesApi.getPiecesDetachees(articleAchat!.data!.articleId),
    enabled: showAddPiece && !!articleAchat?.data?.articleId,
  });

  const { data: techniciens } = useQuery({
    queryKey: ['techniciens'],
    queryFn: () => techniciensApi.getAllTechniciens(),
    enabled: showAssignTechnicien,
  });

  const updateStatusMutation = useMutation({
    mutationFn: (data: UpdateInterventionStatutDto) =>
      interventionsApi.updateInterventionStatut(interventionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention', interventionId] });
      toast.success('Statut mis à jour');
      setShowChangeStatus(false);
    },
  });

  const addPieceMutation = useMutation({
    mutationFn: (data: AddPieceUtiliseeDto) =>
      interventionsApi.addPieceUtilisee(interventionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention', interventionId] });
      toast.success('Pièce ajoutée avec succès');
      setShowAddPiece(false);
    },
  });

  const assignTechnicienMutation = useMutation({
    mutationFn: (data: AssignTechnicienDto) =>
      interventionsApi.updateInterventionTechnicien(interventionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention', interventionId] });
      toast.success('Technicien assigné avec succès');
      setShowAssignTechnicien(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => interventionsApi.deleteIntervention(interventionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interventions'] });
      toast.success('Intervention supprimée avec succès');
      navigate('/responsable/interventions');
    },
  });

  const {
    register: registerStatus,
    handleSubmit: handleSubmitStatus,
    formState: { errors: errorsStatus },
  } = useForm<UpdateInterventionStatutDto>();

  const {
    register: registerPiece,
    handleSubmit: handleSubmitPiece,
    formState: { errors: errorsPiece },
    reset: resetPiece,
  } = useForm<AddPieceUtiliseeDto>();

  const {
    register: registerTechnicien,
    handleSubmit: handleSubmitTechnicien,
    formState: { errors: errorsTechnicien },
  } = useForm<AssignTechnicienDto>();

   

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

  const onSubmitStatus = async (data: UpdateInterventionStatutDto) => {
    try {
      await updateStatusMutation.mutateAsync(data);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const onSubmitPiece = async (data: AddPieceUtiliseeDto) => {
    try {
      await addPieceMutation.mutateAsync(data);
      resetPiece();
    } catch (error) {
      console.error('Error adding piece:', error);
    }
  };

  const onSubmitTechnicien = async (data: AssignTechnicienDto) => {
    try {
      await assignTechnicienMutation.mutateAsync(data);
    } catch (error) {
      console.error('Error assigning technicien:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette intervention ?')) {
      try {
        await deleteMutation.mutateAsync();
      } catch (error) {
        console.error('Error deleting intervention:', error);
      }
    }
  };

  const handleDownloadFacturePdf = async () => {
    setIsDownloadingPdf(true);
    try {
      const response = await pdfApi.downloadFacture(interventionId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `facture-intervention-${interventionId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Facture PDF téléchargée');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Erreur lors du téléchargement de la facture PDF');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleDownloadRapportPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      const response = await pdfApi.downloadRapportIntervention(interventionId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rapport-intervention-${interventionId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Rapport PDF téléchargé');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Erreur lors du téléchargement du rapport PDF');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  // Vérifier si l'intervention est terminée ou annulée
  const isInterventionClosed = interv.statut === 'Terminee' || interv.statut === 'Annulee';

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Intervention #${interv.id}`}
        subtitle={<StatusBadge status={interv.statut} />}
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Interventions', path: '/responsable/interventions' },
          { label: `Intervention #${interv.id}` },
        ]}
        icon={
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
            interv.statut === 'Planifiee' ? 'bg-gradient-to-br from-yellow-400 to-orange-500 shadow-yellow-200' :
            interv.statut === 'EnCours' ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-200' :
            interv.statut === 'Terminee' ? 'bg-gradient-to-br from-green-500 to-emerald-600 shadow-green-200' :
            'bg-gradient-to-br from-red-500 to-pink-600 shadow-red-200'
          }`}>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            </svg>
          </div>
        }
        actions={
          !isInterventionClosed ? (
            <div className="flex gap-3">
              <Button
                onClick={() => navigate(`/responsable/interventions/${interventionId}/edit`)}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-blue-200 hover:shadow-blue-300 transition-all duration-300 transform hover:scale-105"
                title="Modifier l'intervention"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Modifier
                </div>
              </Button>
              <Button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                loading={deleteMutation.isPending}
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold rounded-xl shadow-md shadow-red-200 hover:shadow-red-300 transition-all duration-300 transform hover:scale-105"
                title="Supprimer l'intervention"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Supprimer
                </div>
              </Button>
            </div>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Informations de l'intervention */}
          <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <CardHeader className="relative">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Informations de l'intervention</h3>
              </div>
            </CardHeader>
            <CardBody className="relative">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="group/field p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 hover:shadow-md transition-all duration-200">
                    <label className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2 block">Réclamation ID</label>
                    <p className="text-base font-semibold text-gray-900">{interv.reclamationId}</p>
                    <p className="text-sm text-gray-600">Réclamation associée</p>
                  </div>
                  <div className="group/field p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 hover:shadow-md transition-all duration-200">
                    <label className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-2 block">Technicien</label>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-md">
                        <span className="text-sm font-bold text-white">
                          {interv.technicienNom?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-base font-semibold text-gray-900">{interv.technicienNom}</p>
                        <p className="text-sm text-gray-600">Technicien assigné</p>
                      </div>
                    </div>
                  </div>
                  <div className="group/field p-4 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 hover:shadow-md transition-all duration-200">
                    <label className="text-xs font-semibold text-purple-700 uppercase tracking-wider mb-2 block">Date d'intervention</label>
                    <p className="text-base font-semibold text-gray-900">{formatDate(interv.dateIntervention)}</p>
                    <p className="text-sm text-gray-600">Planifiée pour cette date</p>
                  </div>
                  <div className="group/field p-4 rounded-xl bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-100 hover:shadow-md transition-all duration-200">
                    <label className="text-xs font-semibold text-orange-700 uppercase tracking-wider mb-2 block">Gratuite</label>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${interv.estGratuite ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <p className="text-base font-semibold text-gray-900">{interv.estGratuite ? 'Oui' : 'Non'}</p>
                    </div>
                    <p className="text-sm text-gray-600">Intervention gratuite</p>
                  </div>
                </div>
                <div className="space-y-6">
                  {interv.montantMainOeuvre && (
                    <div className="group/field p-4 rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-100 hover:shadow-md transition-all duration-200">
                      <label className="text-xs font-semibold text-cyan-700 uppercase tracking-wider mb-2 block">Main d'œuvre</label>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(interv.montantMainOeuvre)}</p>
                      <p className="text-sm text-gray-600">Coût de la main d'œuvre</p>
                    </div>
                  )}
                  <div className="group/field p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-100 hover:shadow-md transition-all duration-200">
                    <label className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2 block">Montant total</label>
                    <p className="text-3xl font-bold text-gray-900">{formatCurrency(interv.montantTotal)}</p>
                    <p className="text-sm text-gray-600">Coût total de l'intervention</p>
                  </div>
                  {interv.commentaire && (
                    <div className="group/field p-4 rounded-xl bg-gradient-to-r from-gray-50 to-slate-50 border border-gray-200 hover:shadow-md transition-all duration-200">
                      <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2 block">Commentaire</label>
                      <p className="text-sm text-gray-800 leading-relaxed bg-white/50 p-3 rounded-lg border">{interv.commentaire}</p>
                    </div>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Pièces utilisées */}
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
                  <h3 className="text-xl font-bold text-gray-900">Pièces utilisées</h3>
                </div>
                {!isInterventionClosed && (
                  <Button
                    onClick={() => setShowAddPiece(!showAddPiece)}
                    className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white font-semibold rounded-xl shadow-md shadow-indigo-200 hover:shadow-indigo-300 transition-all duration-300 transform hover:scale-105"
                  >
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Ajouter
                    </div>
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardBody className="relative p-0">
              {!isInterventionClosed && showAddPiece && (
                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-indigo-50/50 to-cyan-50/50">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-md">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Ajouter une pièce</h4>
                  </div>
                  <form onSubmit={handleSubmitPiece(onSubmitPiece)} className="space-y-6">
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
                        <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        </svg>
                        Pièce détachée
                      </label>
                      <div className="relative">
                        <select
                          {...registerPiece('pieceDetacheeId', {
                            required: 'Pièce requise',
                            valueAsNumber: true,
                          })}
                          className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 px-5 font-medium outline-none transition-all duration-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 hover:border-indigo-300 shadow-sm hover:shadow-md text-gray-900"
                        >
                          <option value="">Sélectionner une pièce</option>
                          {piecesDetachees?.data?.map((piece) => (
                            <option key={piece.id} value={piece.id}>
                              {piece.nom} - {piece.reference} ({formatCurrency(piece.prix)}) - Stock: {piece.stock}
                            </option>
                          ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                      {(!piecesDetachees?.data || piecesDetachees.data.length === 0) && (
                        <p className="mt-2 text-sm text-amber-600 font-medium flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          Aucune pièce détachée disponible pour cet article
                        </p>
                      )}
                      {errorsPiece.pieceDetacheeId && (
                        <p className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {errorsPiece.pieceDetacheeId.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
                        <svg className="w-4 h-4 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                        </svg>
                        Quantité
                      </label>
                      <div className="relative">
                        <input
                          {...registerPiece('quantite', {
                            required: 'Quantité requise',
                            min: { value: 1, message: 'La quantité doit être au moins 1' },
                            valueAsNumber: true,
                          })}
                          type="number"
                          placeholder="1"
                          className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 px-5 font-medium outline-none transition-all duration-300 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 hover:border-cyan-300 shadow-sm hover:shadow-md text-gray-900"
                        />
                      </div>
                      {errorsPiece.quantite && (
                        <p className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {errorsPiece.quantite.message}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-4 pt-4">
                      <Button
                        type="submit"
                        disabled={addPieceMutation.isPending}
                        loading={addPieceMutation.isPending}
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white font-semibold rounded-xl shadow-md shadow-indigo-200 hover:shadow-indigo-300 transition-all duration-300 transform hover:scale-105"
                      >
                        <div className="flex items-center justify-center gap-2">
                          {addPieceMutation.isPending ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Ajout...
                            </>
                          ) : (
                            <>
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                              Ajouter la pièce
                            </>
                          )}
                        </div>
                      </Button>
                      <Button
                        type="button"
                        onClick={() => {
                          setShowAddPiece(false);
                          resetPiece();
                        }}
                        className="px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-semibold rounded-xl shadow-md shadow-gray-200 hover:shadow-gray-300 transition-all duration-300 transform hover:scale-105"
                      >
                        <div className="flex items-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Annuler
                        </div>
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              <div className="p-6">
                {interv.piecesUtilisees && interv.piecesUtilisees.length > 0 ? (
                  <div className="space-y-4">
                    {interv.piecesUtilisees.map((piece) => (
                      <div key={piece.id} className="group relative overflow-hidden bg-gradient-to-r from-white to-gray-50 border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 hover:border-indigo-200">
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="relative flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-md">
                              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-lg font-bold text-gray-900 group-hover:text-indigo-700 transition-colors">{piece.pieceNom}</p>
                              <p className="text-sm text-gray-600">Ref: {piece.pieceReference}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-4">
                              <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100">
                                <p className="text-sm text-gray-500 font-medium">Quantité</p>
                                <p className="text-lg font-bold text-indigo-600">{piece.quantite}</p>
                              </div>
                              <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100">
                                <p className="text-sm text-gray-500 font-medium">Sous-total</p>
                                <p className="text-xl font-bold text-gray-900">{formatCurrency(piece.sousTotal)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-6 shadow-md">
                      <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune pièce utilisée</h3>
                    <p className="text-gray-500 text-center max-w-sm">Aucune pièce détachée n'a encore été utilisée pour cette intervention.</p>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {interv.statut === 'Terminee' && facture?.data && (
            <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center shadow-md">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Details intervention(s)</h3>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      onClick={handleDownloadFacturePdf}
                      disabled={isDownloadingPdf}
                      loading={isDownloadingPdf}
                      className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white font-semibold rounded-xl shadow-md shadow-emerald-200 hover:shadow-emerald-300 transition-all duration-300 transform hover:scale-105"
                    >
                      <div className="flex items-center gap-2">
                        {isDownloadingPdf ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Téléchargement...
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Facture PDF
                          </>
                        )}
                      </div>
                    </Button>
                    <Button
                      onClick={handleDownloadRapportPdf}
                      disabled={isDownloadingPdf}
                      loading={isDownloadingPdf}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold rounded-xl shadow-md shadow-blue-200 hover:shadow-blue-300 transition-all duration-300 transform hover:scale-105"
                    >
                      <div className="flex items-center gap-2">
                        {isDownloadingPdf ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Téléchargement...
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Rapport PDF
                          </>
                        )}
                      </div>
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
            </Card>
          )}
        </div>

        <div className="space-y-8">
          {!isInterventionClosed && (
            <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Actions rapides</h3>
                </div>
              </CardHeader>
              <CardBody className="relative">
                <div className="space-y-4">
                  <Button
                    onClick={() => setShowChangeStatus(!showChangeStatus)}
                    className="w-full px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold rounded-xl shadow-md shadow-amber-200 hover:shadow-amber-300 transition-all duration-300 transform hover:scale-105"
                  >
                    <div className="flex items-center justify-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Changer le statut
                    </div>
                  </Button>
                  <Button
                    onClick={() => setShowAssignTechnicien(!showAssignTechnicien)}
                    className="w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-xl shadow-md shadow-purple-200 hover:shadow-purple-300 transition-all duration-300 transform hover:scale-105"
                  >
                    <div className="flex items-center justify-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {interv.technicienNom ? 'Changer de technicien' : 'Assigner technicien'}
                    </div>
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}

          {!isInterventionClosed && showChangeStatus && (
            <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Changer le statut</h3>
                </div>
              </CardHeader>
              <CardBody className="relative">
                <form onSubmit={handleSubmitStatus(onSubmitStatus)} className="space-y-6">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
                      <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Nouveau statut
                    </label>
                    <div className="relative">
                      <select
                        {...registerStatus('statut', { required: 'Statut requis' })}
                        className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 px-5 font-medium outline-none transition-all duration-300 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 hover:border-amber-300 shadow-sm hover:shadow-md text-gray-900"
                      >
                        <option value="Planifiee">Planifiée</option>
                        <option value="EnCours">En Cours</option>
                        <option value="Terminee">Terminée</option>
                        <option value="Annulee">Annulée</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    {errorsStatus.statut && (
                      <p className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {errorsStatus.statut.message}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-4">
                    <Button
                      type="submit"
                      disabled={updateStatusMutation.isPending}
                      loading={updateStatusMutation.isPending}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold rounded-xl shadow-md shadow-amber-200 hover:shadow-amber-300 transition-all duration-300 transform hover:scale-105"
                    >
                      <div className="flex items-center justify-center gap-2">
                        {updateStatusMutation.isPending ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Mise à jour...
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Mettre à jour
                          </>
                        )}
                      </div>
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setShowChangeStatus(false)}
                      className="px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-semibold rounded-xl shadow-md shadow-gray-200 hover:shadow-gray-300 transition-all duration-300 transform hover:scale-105"
                    >
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Annuler
                      </div>
                    </Button>
                  </div>
                </form>
              </CardBody>
            </Card>
          )}

          {!isInterventionClosed && showAssignTechnicien && (
            <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Assigner technicien</h3>
                </div>
              </CardHeader>
              <CardBody className="relative">
                <form onSubmit={handleSubmitTechnicien(onSubmitTechnicien)} className="space-y-6">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
                      <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Technicien
                    </label>
                    <div className="relative">
                      <select
                        {...registerTechnicien('technicienId', {
                          required: 'Technicien requis',
                          valueAsNumber: true,
                        })}
                        className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 px-5 font-medium outline-none transition-all duration-300 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 hover:border-purple-300 shadow-sm hover:shadow-md text-gray-900"
                      >
                        <option value="">Sélectionner un technicien</option>
                        {techniciens?.data?.map((tech) => (
                          <option key={tech.id} value={tech.id}>
                            {tech.nomComplet} - {tech.specialite}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    {errorsTechnicien.technicienId && (
                      <p className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {errorsTechnicien.technicienId.message}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-4">
                    <Button
                      type="submit"
                      disabled={assignTechnicienMutation.isPending}
                      loading={assignTechnicienMutation.isPending}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-xl shadow-md shadow-purple-200 hover:shadow-purple-300 transition-all duration-300 transform hover:scale-105"
                    >
                      <div className="flex items-center justify-center gap-2">
                        {assignTechnicienMutation.isPending ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Assignation...
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Assigner
                          </>
                        )}
                      </div>
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setShowAssignTechnicien(false)}
                      className="px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-semibold rounded-xl shadow-md shadow-gray-200 hover:shadow-gray-300 transition-all duration-300 transform hover:scale-105"
                    >
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Annuler
                      </div>
                    </Button>
                  </div>
                </form>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterventionDetailsPage;
