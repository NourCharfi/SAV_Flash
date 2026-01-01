import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { evaluationsApi, Evaluation, CreateEvaluationRequest } from '../../api/newFeatures';
import { clientsApi } from '../../api/clients';
import { useAuthStore } from '../../store/authStore';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';

const EvaluationPage = () => {
  const { interventionId } = useParams<{ interventionId: string }>();
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  
  const [existingEvaluation, setExistingEvaluation] = useState<Evaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState('');
  const [hoveredStar, setHoveredStar] = useState(0);

  useEffect(() => {
    const checkExistingEvaluation = async () => {
      if (!interventionId) return;
      
      try {
        setLoading(true);
        const response = await evaluationsApi.getByIntervention(parseInt(interventionId));
        if (response.data.data) {
          setExistingEvaluation(response.data.data);
        }
      } catch (err) {
        const axiosErr = err as { response?: { status?: number } };
        if (axiosErr.response?.status !== 404) {
          console.error('Erreur:', err);
        }
      } finally {
        setLoading(false);
      }
    };

    checkExistingEvaluation();
  }, [interventionId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let clientId = user?.clientId;
    
    if (!clientId && user) {
      try {
        const clientResponse = await clientsApi.getMyProfile();
        if (clientResponse.success && clientResponse.data) {
          clientId = clientResponse.data.id;
          setUser({
            ...user,
            clientId: clientId
          });
        }
      } catch (err) {
        console.warn('Could not fetch client profile:', err);
      }
    }
    
    if (!interventionId || !clientId) {
      setError('Données manquantes. Veuillez vous assurer d\'avoir un profil client créé.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      
      const data: CreateEvaluationRequest = {
        interventionId: parseInt(interventionId),
        clientId: clientId,
        note,
        commentaire: commentaire.trim() || undefined
      };
      
      await evaluationsApi.create(data);
      setSuccess(true);
      
      setTimeout(() => {
        navigate(-1);
      }, 2000);
    } catch (err) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Erreur lors de l\'envoi de l\'évaluation');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating: number, interactive: boolean = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          interactive ? (
            <button
              key={star}
              type="button"
              onClick={() => setNote(star)}
              onMouseEnter={() => setHoveredStar(star)}
              onMouseLeave={() => setHoveredStar(0)}
              className="transition-all duration-200 hover:scale-110 focus:outline-none"
            >
              <svg
                className={`w-10 h-10 ${
                  star <= (hoveredStar || note)
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-gray-300 fill-gray-300'
                }`}
                viewBox="0 0 24 24"
              >
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
            </button>
          ) : (
            <svg
              key={star}
              className={`w-8 h-8 ${
                star <= rating
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-300 fill-gray-300'
              }`}
              viewBox="0 0 24 24"
            >
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
          )
        ))}
      </div>
    );
  };

  if (loading) return <LoadingSpinner fullScreen />;
  
  if (existingEvaluation) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader
          title="Évaluation"
          icon={<div className="p-2 bg-gradient-to-r from-yellow-500 to-amber-600 rounded-lg"><svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg></div>}
          breadcrumb={[
            { label: 'Mes réclamations', path: '/client/reclamations' },
            { label: 'Évaluation' },
          ]}
        />
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="relative">
            {/* Décoration d'arrière-plan */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl transform -rotate-1 opacity-50"></div>
            
            <Card className="relative bg-white/90 backdrop-blur-sm border border-gray-200 shadow-xl rounded-3xl overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
              
              <CardBody className="p-10">
                <div className="text-center">
                  {/* Icône de succès */}
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 mb-8">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                      <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  
                  <h1 className="text-3xl font-bold text-gray-900 mb-4">
                    Évaluation déjà soumise
                  </h1>
                  
                  <p className="text-gray-600 mb-10 text-lg">
                    Vous avez déjà évalué cette intervention le{' '}
                    <span className="font-semibold text-gray-900">
                      {new Date(existingEvaluation.createdAt).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </p>
                  
                  {/* Carte d'évaluation existante */}
                  <div className="max-w-2xl mx-auto bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200 shadow-lg">
                    <div className="mb-8">
                      <div className="text-sm font-medium text-gray-500 mb-3 uppercase tracking-wider">
                        Votre note
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="flex items-baseline gap-2">
                          <span className="text-5xl font-bold text-gray-900">{existingEvaluation.note}</span>
                          <span className="text-xl text-gray-500">/5</span>
                        </div>
                        <div className="flex-1">
                          {renderStars(existingEvaluation.note)}
                        </div>
                      </div>
                    </div>
                    
                    {existingEvaluation.commentaire && (
                      <div>
                        <div className="text-sm font-medium text-gray-500 mb-3 uppercase tracking-wider">
                          Votre commentaire
                        </div>
                        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                          <p className="text-gray-700 text-lg leading-relaxed italic">
                            "{existingEvaluation.commentaire}"
                          </p>
                        </div>
                      </div>
                    )}
                    
                    <div className="mt-10 pt-8 border-t border-gray-200">
                      <div className="flex items-center justify-center gap-2 text-gray-500">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Évaluation soumise avec succès</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-10">
                    <Button
                      onClick={() => navigate(-1)}
                      variant="primary"
                      className="px-12 py-4 text-lg rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      <span className="flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Retour à mes réclamations
                      </span>
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader
          title="Évaluation"
          icon={<div className="p-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg"><svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>}
          breadcrumb={[
            { label: 'Mes réclamations', path: '/client/reclamations' },
            { label: 'Évaluation' },
          ]}
        />
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-green-50 to-emerald-50 rounded-3xl transform rotate-1 opacity-50"></div>
            
            <Card className="relative bg-white/90 backdrop-blur-sm border border-gray-200 shadow-xl rounded-3xl overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-emerald-500"></div>
              
              <CardBody className="p-12 text-center">
                {/* Animation de succès */}
                <div className="mb-10">
                  <div className="relative inline-block">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 animate-pulse-slow"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <svg className="w-20 h-20 text-emerald-600 animate-bounce-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                <h1 className="text-4xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  Merci pour votre évaluation !
                </h1>
                
                <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto leading-relaxed">
                  Votre retour est précieux et nous aide à améliorer continuellement la qualité de nos services.
                </p>
                
                {/* Stats/métriques */}
                <div className="grid grid-cols-3 gap-6 max-w-xl mx-auto mb-12">
                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                    <div className="text-3xl font-bold text-emerald-600 mb-2">{note}</div>
                    <div className="text-sm text-gray-500">Note attribuée</div>
                  </div>
                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      {commentaire.length > 0 ? '✓' : '—'}
                    </div>
                    <div className="text-sm text-gray-500">Commentaire</div>
                  </div>
                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                    <div className="text-3xl font-bold text-purple-600 mb-2">
                      {new Date().getDate()}
                    </div>
                    <div className="text-sm text-gray-500">Jour</div>
                  </div>
                </div>
                
                <div className="animate-pulse">
                  <p className="text-gray-600 mb-4">
                    <span className="inline-flex items-center gap-2">
                      <svg className="w-5 h-5 animate-spin-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Redirection automatique en cours...
                    </span>
                  </p>
                  <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden mx-auto">
                    <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 animate-progress"></div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Évaluer l'intervention"
        subtitle={`Intervention #${interventionId}`}
        icon={<div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg"><svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg></div>}
        breadcrumb={[
          { label: 'Mes réclamations', path: '/client/reclamations' },
          { label: 'Évaluation' },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="relative">
          {/* Décoration d'arrière-plan */}
          <div className="absolute -inset-4 bg-gradient-to-r from-blue-100/20 to-purple-100/20 rounded-3xl blur-xl"></div>
          
          <Card className="relative bg-white/95 backdrop-blur-sm border border-gray-200 shadow-2xl rounded-3xl overflow-hidden">
            {/* Barre de progression décorative */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
            
            <CardBody className="p-10">
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 mb-6">
                  <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Partagez votre expérience
                </h2>
                <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                  Votre évaluation nous aide à améliorer continuellement la qualité de nos services
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-12">
                {error && (
                  <div className="animate-slide-down">
                    <ErrorMessage message={error} />
                  </div>
                )}

                {/* Section Note */}
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200 shadow-lg">
                  <div className="text-center mb-8">
                    <label className="block text-xl font-semibold text-gray-900 mb-4">
                      Comment évaluez-vous cette intervention ?
                    </label>
                    <p className="text-gray-500 mb-6">
                      Sélectionnez une note de 1 à 5 étoiles
                    </p>
                    
                    {/* Étoiles interactives */}
                    <div className="flex justify-center gap-2 mb-6">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNote(star)}
                          onMouseEnter={() => setHoveredStar(star)}
                          onMouseLeave={() => setHoveredStar(0)}
                          className="transition-all duration-300 hover:scale-125 focus:outline-none group"
                        >
                          <div className="relative">
                            <svg
                              className={`w-16 h-16 transition-all duration-300 ${
                                star <= (hoveredStar || note)
                                  ? 'text-yellow-400 fill-yellow-400 transform scale-110'
                                  : 'text-gray-300 fill-gray-300 group-hover:text-yellow-300'
                              }`}
                              viewBox="0 0 24 24"
                            >
                              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                            </svg>
                            <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-sm font-medium text-gray-700">
                              {star}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    {/* Feedback visuel de la note */}
                    <div className="mt-10">
                      <div className={`inline-flex items-center gap-4 px-8 py-4 rounded-full ${
                        note === 1 ? 'bg-red-50 text-red-700' :
                        note === 2 ? 'bg-orange-50 text-orange-700' :
                        note === 3 ? 'bg-yellow-50 text-yellow-700' :
                        note === 4 ? 'bg-green-50 text-green-700' :
                        'bg-emerald-50 text-emerald-700'
                      }`}>
                        <span className="text-2xl">
                          {note === 1 && '😞 Très insatisfait'}
                          {note === 2 && '😕 Insatisfait'}
                          {note === 3 && '😐 Neutre'}
                          {note === 4 && '🙂 Satisfait'}
                          {note === 5 && '😊 Très satisfait'}
                        </span>
                        <span className="text-lg font-semibold">({note}/5)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section Commentaire */}
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200 shadow-lg">
                  <div className="mb-6">
                    <label className="form-label text-lg font-semibold text-gray-900 mb-4">
                      Commentaire (optionnel)
                    </label>
                    <p className="text-gray-500 mb-6">
                      Partagez plus en détail votre expérience avec notre service
                    </p>
                    
                    <div className="relative">
                      <textarea
                        value={commentaire}
                        onChange={(e) => setCommentaire(e.target.value)}
                        className="form-input text-lg p-6 border-2 border-gray-300 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 min-h-[180px] resize-none"
                        placeholder="Décrivez votre expérience avec l'intervention...
- Qu'avez-vous apprécié ?
- Y a-t-il des points à améliorer ?
- Recommanderiez-vous notre service ?"
                        maxLength={1000}
                      />
                      <div className="absolute bottom-4 right-4 flex items-center gap-2">
                        <div className={`text-sm font-medium ${
                          commentaire.length === 1000 ? 'text-red-500' : 'text-gray-500'
                        }`}>
                          {commentaire.length}/1000
                        </div>
                        <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                      </div>
                    </div>
                    
                    {/* Indicateur de progression */}
                    <div className="mt-4">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${
                            commentaire.length === 0 ? 'w-0' :
                            commentaire.length < 300 ? 'w-1/4 bg-green-400' :
                            commentaire.length < 600 ? 'w-1/2 bg-green-500' :
                            commentaire.length < 900 ? 'w-3/4 bg-yellow-500' :
                            'w-full bg-red-500'
                          }`}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex flex-col sm:flex-row gap-6 pt-8">
                  <Button
                    type="submit"
                    variant="primary"
                    loading={submitting}
                    disabled={submitting}
                    className="flex-1 py-5 text-lg rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center gap-3">
                        <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Envoi en cours...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-3">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        Envoyer mon évaluation
                      </span>
                    )}
                  </Button>
                  
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate(-1)}
                    className="py-5 text-lg rounded-xl border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all duration-300"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Annuler
                    </span>
                  </Button>
                </div>

                {/* Informations supplémentaires */}
                <div className="pt-8 border-t border-gray-200">
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Votre évaluation est anonyme</span>
                    </div>
                    <div className="hidden sm:block w-1 h-1 rounded-full bg-gray-300"></div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <span>Données sécurisées</span>
                    </div>
                    <div className="hidden sm:block w-1 h-1 rounded-full bg-gray-300"></div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Utilisée pour améliorer nos services</span>
                    </div>
                  </div>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EvaluationPage;