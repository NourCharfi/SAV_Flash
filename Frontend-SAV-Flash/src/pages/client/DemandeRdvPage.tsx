import { useState, useEffect, useMemo } from 'react';
import { rdvApi, DemandeRdv, CreateDemandeRdvRequest, CreneauDisponible } from '../../api/newFeatures';
import { clientsApi } from '../../api/clients';
import { ClientDto } from '../../types';
import { useAuthStore } from '../../store/authStore';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Liste des motifs prédéfinis pour le SAV
const MOTIFS_PREDEFINIS = [
  { value: 'diagnostic_chauffage', label: 'Diagnostic chauffage central', icon: '🔥' },
  { value: 'reparation_plomberie', label: 'Réparation plomberie', icon: '🚰' },
  { value: 'installation_radiateur', label: 'Installation radiateur', icon: '🌡️' },
  { value: 'entretien_chaudiere', label: 'Entretien chaudière', icon: '⚙️' },
  { value: 'remplacement_robinetterie', label: 'Remplacement robinetterie', icon: '🔧' },
  { value: 'depannage_urgence', label: 'Dépannage urgence', icon: '🚨' },
  { value: 'autre', label: 'Autre (préciser)', icon: '📝' },
];

const DemandeRdvPage = () => {
  const { user } = useAuthStore();
  
  const [clientProfile, setClientProfile] = useState<ClientDto | null>(null);
  const [myDemandes, setMyDemandes] = useState<DemandeRdv[]>([]);
  const [creneaux, setCreneaux] = useState<CreneauDisponible[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCreneaux, setLoadingCreneaux] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  
  // Form state
  const [motifType, setMotifType] = useState<string>('');
  const [motifAutre, setMotifAutre] = useState('');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [selectedCreneauId, setSelectedCreneauId] = useState<number | null>(null);
  const [commentaire, setCommentaire] = useState('');

  // Calculer les créneaux disponibles pour la date sélectionnée
  const creneauxPourDate = useMemo(() => {
    if (!selectedDate) return [];
    const dateStart = new Date(selectedDate);
    dateStart.setHours(0, 0, 0, 0);
    const dateEnd = new Date(selectedDate);
    dateEnd.setHours(23, 59, 59, 999);
    
    return creneaux.filter(c => {
      const creneauDate = new Date(c.dateDebut);
      return creneauDate >= dateStart && creneauDate <= dateEnd && !c.estReserve;
    }).sort((a, b) => new Date(a.dateDebut).getTime() - new Date(b.dateDebut).getTime());
  }, [creneaux, selectedDate]);

  // Charger les demandes du client
  useEffect(() => {
    const fetchMyDemandes = async () => {
      if (!user?.clientId) return;
      
      try {
        setLoading(true);
        
        // Charger le profil client
        const profileResponse = await clientsApi.getMyProfile();
        if (profileResponse.data.data) {
          setClientProfile(profileResponse.data.data);
        }
        
        const response = await rdvApi.getDemandesByClient(user.clientId);
        setMyDemandes(response.data.data || []);
      } catch (err) {
        console.error('Erreur:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyDemandes();
  }, [user?.clientId]);

  // Charger les créneaux disponibles
  useEffect(() => {
    const fetchCreneaux = async () => {
      try {
        setLoadingCreneaux(true);
        const today = new Date().toISOString().split('T')[0];
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        
        const response = await rdvApi.getCreneauxDisponibles(today, nextMonth.toISOString().split('T')[0]);
        setCreneaux(response.data.data || []);
      } catch (err) {
        console.error('Erreur chargement créneaux:', err);
      } finally {
        setLoadingCreneaux(false);
      }
    };

    fetchCreneaux();
  }, []);

  // Obtenir le motif final
  const getMotifFinal = () => {
    if (motifType === 'autre') {
      return motifAutre.trim();
    }
    const motif = MOTIFS_PREDEFINIS.find(m => m.value === motifType);
    return motif?.label || '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.clientId) {
      setError('Vous devez être connecté');
      return;
    }

    const motifFinal = getMotifFinal();
    if (!motifFinal) {
      setError('Veuillez sélectionner ou saisir un motif');
      return;
    }

    if (!selectedCreneauId) {
      setError('Veuillez sélectionner un créneau pour votre rendez-vous');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      
      const data: CreateDemandeRdvRequest = {
        clientId: user.clientId,
        clientNom: clientProfile?.nom,
        clientPrenom: clientProfile?.prenom,
        motif: motifFinal,
        creneauId: selectedCreneauId || undefined,
        dateSouhaitee: selectedDate,
        commentaire: commentaire.trim() || undefined
      };
      
      await rdvApi.createDemande(data);
      setSuccess(true);
      
      // Refresh demandes
      const response = await rdvApi.getDemandesByClient(user.clientId);
      setMyDemandes(response.data.data || []);
      
      // Refresh créneaux
      const today = new Date().toISOString().split('T')[0];
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      const creneauxResponse = await rdvApi.getCreneauxDisponibles(today, nextMonth.toISOString().split('T')[0]);
      setCreneaux(creneauxResponse.data.data || []);
      
      // Reset form
      setMotifType('');
      setMotifAutre('');
      setSelectedCreneauId(null);
      setCommentaire('');
      
      setTimeout(() => {
        setSuccess(false);
        setActiveTab('history');
      }, 2000);
    } catch (err) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Erreur lors de la demande');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelDemande = async (demandeId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette demande ?')) return;
    
    try {
      await rdvApi.annulerDemande(demandeId);
      // Refresh
      if (user?.clientId) {
        const response = await rdvApi.getDemandesByClient(user.clientId);
        setMyDemandes(response.data.data || []);
      }
    } catch (err) {
      console.error('Erreur annulation:', err);
    }
  };

  // Formatter l'heure
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  
  if (loading) return <LoadingSpinner fullScreen />;
  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Rendez-vous"
        subtitle="Planifiez un rendez-vous pour maintenance ou service"
        icon={<div className="p-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg"><svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>}
        breadcrumb={[
          { label: 'Dashboard', path: '/client/dashboard' },
          { label: 'Interventions' },
        ]}
      />

      <div className="max-w-6xl mx-auto">
        {/* Tabs Modernisés */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-2 mb-8 flex overflow-hidden">
          <button
            onClick={() => setActiveTab('new')}
            className={`flex-1 px-6 py-4 font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-3 ${
              activeTab === 'new'
                ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg transform scale-[1.02]'
                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <div className={`p-2 rounded-lg ${activeTab === 'new' ? 'bg-white/20' : 'bg-blue-100'}`}>
              <svg className={`w-5 h-5 ${activeTab === 'new' ? 'text-white' : 'text-blue-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            Nouvelle demande
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 px-6 py-4 font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-3 relative ${
              activeTab === 'history'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg transform scale-[1.02]'
                : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50'
            }`}
          >
            <div className={`p-2 rounded-lg ${activeTab === 'history' ? 'bg-white/20' : 'bg-emerald-100'}`}>
              <svg className={`w-5 h-5 ${activeTab === 'history' ? 'text-white' : 'text-emerald-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            Mes demandes
            {myDemandes.length > 0 && (
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                activeTab === 'history' ? 'bg-white/30 text-white' : 'bg-emerald-100 text-emerald-600'
              }`}>
                {myDemandes.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'new' && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.01] transition-all duration-300">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-8">
              <h2 className="text-2xl font-bold text-white flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                Nouvelle demande de rendez-vous
              </h2>
              <p className="text-blue-100 mt-2">Planifiez votre intervention en quelques étapes simples</p>
            </div>

            <div className="p-8">
              {success ? (
                <div className="text-center py-12">
                  <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-gradient-to-r from-emerald-400 to-green-500 mb-8 shadow-lg">
                    <svg className="h-12 w-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-3">Demande envoyée avec succès !</h2>
                  <p className="text-gray-600 text-lg mb-6">Vous serez notifié une fois le RDV confirmé par le responsable.</p>
                  <Button
                    onClick={() => {
                      setSuccess(false);
                      setActiveTab('history');
                    }}
                    className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Voir mes demandes
                  </Button>
                </div>
              ) : (
                <>
                  {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                      <svg className="w-6 h-6 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-red-700 font-medium">{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Motif Modernisé */}
                    <div className="space-y-4">
                      <label className="block text-lg font-bold text-gray-800 flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        Nature de l'intervention souhaitée *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {MOTIFS_PREDEFINIS.map((motif) => (
                          <button
                            key={motif.value}
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setMotifType(motif.value);
                            }}
                            className={`group relative p-6 rounded-2xl border-2 text-left transition-all duration-300 cursor-pointer select-none transform hover:scale-105 ${
                              motifType === motif.value
                                ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 ring-4 ring-blue-200 shadow-xl'
                                : 'border-gray-200 hover:border-blue-300 hover:bg-gradient-to-br hover:from-gray-50 hover:to-blue-50 hover:shadow-lg'
                            }`}
                          >
                            {motifType === motif.value && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                            <div className={`text-3xl mb-3 transition-transform duration-300 ${motifType === motif.value ? 'scale-110' : 'group-hover:scale-110'}`}>
                              {motif.icon}
                            </div>
                            <div className={`text-sm font-semibold transition-colors duration-300 ${
                              motifType === motif.value ? 'text-blue-700' : 'text-gray-700 group-hover:text-blue-600'
                            }`}>
                              {motif.label}
                            </div>
                          </button>
                        ))}
                      </div>

                      {motifType === 'autre' && (
                        <div className="mt-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl">
                          <label className="block text-sm font-semibold text-amber-800 mb-2 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Précisez votre besoin
                          </label>
                          <input
                            type="text"
                            value={motifAutre}
                            onChange={(e) => setMotifAutre(e.target.value)}
                            className="w-full px-4 py-3 border border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white shadow-sm"
                            placeholder="Décrivez brièvement votre problème..."
                            maxLength={200}
                            required
                          />
                        </div>
                      )}
                    </div>

                    {/* Date souhaitée Modernisée */}
                    <div className="space-y-3">
                      <label className="block text-lg font-bold text-gray-800 flex items-center gap-3">
                        <div className="p-2 bg-emerald-100 rounded-lg">
                          <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        Date souhaitée *
                      </label>
                      <div className="relative">
                        <input
                          type="date"
                          value={selectedDate}
                          onChange={(e) => {
                            setSelectedDate(e.target.value);
                            setSelectedCreneauId(null); // Reset créneau quand la date change
                          }}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md text-lg"
                          required
                        />
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-emerald-500">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Créneaux disponibles Modernisés */}
                    <div className="space-y-4">
                      <label className="block text-lg font-bold text-gray-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <span>Créneau horaire *</span>
                        </div>
                        {loadingCreneaux && <LoadingSpinner size="sm" />}
                      </label>

                      {!loadingCreneaux && creneauxPourDate.length === 0 ? (
                        <div className="p-8 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl text-center">
                          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 mb-4">
                            <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <p className="text-amber-800 font-bold text-lg mb-2">Aucun créneau disponible</p>
                          <p className="text-amber-700">
                            Aucun créneau n'est disponible pour cette date. Veuillez choisir une autre date.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {creneauxPourDate.map((creneau) => (
                            <button
                              key={creneau.id}
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setSelectedCreneauId(creneau.id);
                              }}
                              className={`group relative p-5 rounded-2xl border-2 text-center transition-all duration-300 cursor-pointer select-none transform hover:scale-105 ${
                                selectedCreneauId === creneau.id
                                  ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-indigo-50 ring-4 ring-purple-200 shadow-xl'
                                  : 'border-gray-200 hover:border-purple-300 hover:bg-gradient-to-br hover:from-gray-50 hover:to-purple-50 hover:shadow-lg'
                              }`}
                            >
                              {selectedCreneauId === creneau.id && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                  </svg>
                                </div>
                              )}
                              <div className={`text-lg font-bold transition-colors duration-300 ${
                                selectedCreneauId === creneau.id ? 'text-purple-700' : 'text-gray-700 group-hover:text-purple-600'
                              }`}>
                                {formatTime(creneau.dateDebut)}
                              </div>
                              <div className={`text-sm transition-colors duration-300 ${
                                selectedCreneauId === creneau.id ? 'text-purple-600' : 'text-gray-500 group-hover:text-purple-500'
                              }`}>
                                à {formatTime(creneau.dateFin)}
                              </div>
                              <div className="text-xs text-gray-400 mt-1">
                                {creneau.technicienNom}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Commentaire optionnel */}
                    <div className="space-y-3">
                      <label className="block text-lg font-bold text-gray-800 flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </div>
                        Commentaire (optionnel)
                      </label>
                      <textarea
                        value={commentaire}
                        onChange={(e) => setCommentaire(e.target.value)}
                        className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md resize-none"
                        placeholder="Ajoutez des détails supplémentaires sur votre demande..."
                        rows={4}
                        maxLength={500}
                      />
                      <div className="text-right text-sm text-gray-500">
                        {commentaire.length}/500 caractères
                      </div>
                    </div>

                    {/* Bouton de soumission */}
                    <div className="pt-6 border-t border-gray-200">
                      <Button
                        type="submit"
                        loading={submitting}
                        className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] border-0 text-lg"
                      >
                        <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                        Envoyer la demande de rendez-vous
                      </Button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            {myDemandes.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-12 text-center">
                <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 mb-6">
                  <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Aucune demande trouvée</h3>
                <p className="text-gray-600">Vous n'avez pas encore fait de demande de rendez-vous.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myDemandes.map((demande) => (
                  <div key={demande.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transform hover:scale-[1.01] transition-all duration-300 hover:shadow-xl">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg">
                              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                            <span className="font-bold text-gray-800 text-lg">
                              {demande.motif || 'Service SAV'}
                            </span>
                            <StatusBadge status={demande.statut} />
                          </div>

                          {demande.reclamationId && (
                            <div className="flex items-center gap-2 text-sm text-blue-600 mb-3 bg-blue-50 px-3 py-1 rounded-lg w-fit">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                              </svg>
                              Lié à la réclamation #{demande.reclamationId}
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                              <div className="p-2 bg-emerald-100 rounded-lg">
                                <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                              <div>
                                <div className="font-medium text-gray-800">Date souhaitée</div>
                                <div className="text-gray-600">
                                  {new Date(demande.dateSouhaitee || demande.datePreferee || '').toLocaleDateString('fr-FR', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </div>
                              </div>
                            </div>

                            {demande.creneau && (
                              <div className="flex items-center gap-3 text-sm text-emerald-600">
                                <div className="p-2 bg-emerald-100 rounded-lg">
                                  <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                </div>
                                <div>
                                  <div className="font-medium text-emerald-800">Créneau confirmé</div>
                                  <div className="text-emerald-700">
                                    {formatTime(demande.creneau.dateDebut)} - {formatTime(demande.creneau.dateFin)}
                                  </div>
                                  <div className="text-xs text-emerald-600">
                                    avec {demande.creneau.technicienNom}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          {demande.commentaire && (
                            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-4">
                              <div className="flex items-start gap-3">
                                <div className="p-2 bg-indigo-100 rounded-lg flex-shrink-0">
                                  <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                  </svg>
                                </div>
                                <div className="flex-1">
                                  <div className="text-sm font-medium text-indigo-800 mb-1">Commentaire</div>
                                  <div className="text-sm text-indigo-700 italic">"{demande.commentaire}"</div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="text-right ml-6">
                          <div className="text-xs text-gray-500 mb-3">
                            Demandé le<br />
                            {new Date(demande.createdAt || demande.dateCreation || '').toLocaleDateString('fr-FR')}
                          </div>

                          {demande.statut === 'EnAttente' && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleCancelDemande(demande.id)}
                              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                            >
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              Annuler
                            </Button>
                          )}
                        </div>
                      </div>

                      {demande.statut === 'Confirmee' && demande.creneau && (
                        <div className="mt-4 p-4 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl flex items-center gap-3">
                          <div className="p-2 bg-emerald-100 rounded-lg">
                            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div className="text-emerald-800 font-medium">
                            RDV confirmé pour le {new Date(demande.creneau.dateDebut).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} de {formatTime(demande.creneau.dateDebut)} à {formatTime(demande.creneau.dateFin)}
                          </div>
                        </div>
                      )}

                      {demande.statut === 'Refusee' && (
                        <div className="mt-4 p-4 bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl flex items-center gap-3">
                          <div className="p-2 bg-red-100 rounded-lg">
                            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div className="text-red-800 font-medium">
                            Demande refusée. Veuillez créer une nouvelle demande avec des disponibilités différentes.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DemandeRdvPage;
