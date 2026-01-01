import { useState, useEffect } from 'react';
import { rdvApi, DemandeRdv, CreneauDisponible } from '../../api/newFeatures';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

const RdvManagementPage = () => {
  const [demandes, setDemandes] = useState<DemandeRdv[]>([]);
  const [historique, setHistorique] = useState<DemandeRdv[]>([]);
  const [creneaux, setCreneaux] = useState<CreneauDisponible[]>([]);
  const [creneauxStats, setCreneauxStats] = useState({
    totalCount: 0,
    totalLibres: 0,
    totalReserves: 0,
    totalPages: 1
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'demandes' | 'historique' | 'creneaux' | 'generer'>('demandes');
  const [refusRaison, setRefusRaison] = useState('');
  const [showRefusModal, setShowRefusModal] = useState(false);
  const [demandeToRefuse, setDemandeToRefuse] = useState<DemandeRdv | null>(null);
  
  // Génération de créneaux
  const [genTechnicienId, setGenTechnicienId] = useState<number>(1);
  const [genDateDebut, setGenDateDebut] = useState<string>(new Date().toISOString().split('T')[0]);
  const [genDateFin, setGenDateFin] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [genHeureDebut, setGenHeureDebut] = useState(8);
  const [genHeureFin, setGenHeureFin] = useState(18);
  const [genDuree, setGenDuree] = useState(60);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Demandes en attente
      const demandesRes = await rdvApi.getDemandesEnAttente();
      setDemandes(demandesRes.data.data || []);
      
      // Toutes les demandes (pour l'historique)
      const allDemandesRes = await rdvApi.getDemandesRdv();
      const allDemandes = allDemandesRes.data.data || [];
      // Filtrer pour n'avoir que les demandes non en attente (historique)
      setHistorique(allDemandes.filter((d: DemandeRdv) => d.statut !== 'EnAttente'));
      
      const today = new Date().toISOString().split('T')[0];
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      
      // Récupérer tous les créneaux avec pagination pour les stats et l'affichage
      const creneauxRes = await rdvApi.getAllCreneaux(today, nextMonth.toISOString().split('T')[0], currentPage, pageSize);
      const result = creneauxRes.data.data;
      setCreneaux(result.creneaux || []);
      setCreneauxStats({
        totalCount: result.totalCount,
        totalLibres: result.totalLibres,
        totalReserves: result.totalReserves,
        totalPages: result.totalPages
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const fetchCreneauxPage = async (page: number) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      
      const creneauxRes = await rdvApi.getAllCreneaux(today, nextMonth.toISOString().split('T')[0], page, pageSize);
      const result = creneauxRes.data.data;
      setCreneaux(result.creneaux || []);
      setCreneauxStats({
        totalCount: result.totalCount,
        totalLibres: result.totalLibres,
        totalReserves: result.totalReserves,
        totalPages: result.totalPages
      });
      setCurrentPage(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAccepterDemande = async (demande: DemandeRdv) => {
    if (!demande.creneauId) {
      setError('Cette demande n\'a pas de créneau sélectionné');
      return;
    }
    
    try {
      await rdvApi.accepterDemande(demande.id, demande.creneauId);
      await fetchData();
    } catch (err) {
      setError('Erreur lors de l\'acceptation');
    }
  };

  const handleRefuserDemande = async () => {
    if (!demandeToRefuse) return;
    
    try {
      await rdvApi.refuserDemande(demandeToRefuse.id, refusRaison);
      setShowRefusModal(false);
      setDemandeToRefuse(null);
      setRefusRaison('');
      await fetchData();
    } catch (err) {
      setError('Erreur lors du refus');
    }
  };

  const handleGenererCreneaux = async () => {
    try {
      const result = await rdvApi.genererCreneaux(
        genTechnicienId,
        genDateDebut,
        genDateFin,
        genHeureDebut,
        genHeureFin,
        genDuree
      );
      const creneauxGeneres = result.data.data || [];
      alert(`${creneauxGeneres.length} créneaux générés avec succès !`);
      await fetchData();
    } catch (err) {
      setError('Erreur lors de la génération');
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
      <PageHeader
        title="Gestion des Rendez-vous"
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable/dashboard' },
          { label: 'Rendez-vous' }
        ]}
        subtitle="Gérez les demandes de rendez-vous et les créneaux disponibles"
        icon={
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="group relative overflow-hidden bg-gradient-to-br from-amber-50 to-orange-100 border-0 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <CardBody className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-amber-700">
                  {demandes.length}
                </div>
                <div className="text-sm text-amber-600 font-medium">Demandes en attente</div>
              </div>
            </div>
            <div className="w-full bg-amber-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${Math.min((demandes.length / 10) * 100, 100)}%` }}
              ></div>
            </div>
          </CardBody>
        </Card>

        <Card className="group relative overflow-hidden bg-gradient-to-br from-green-50 to-emerald-100 border-0 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <CardBody className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-green-700">
                  {creneauxStats.totalLibres}
                </div>
                <div className="text-sm text-green-600 font-medium">Créneaux libres</div>
              </div>
            </div>
            <div className="w-full bg-green-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${creneauxStats.totalCount > 0 ? (creneauxStats.totalLibres / creneauxStats.totalCount) * 100 : 0}%` }}
              ></div>
            </div>
          </CardBody>
        </Card>

        <Card className="group relative overflow-hidden bg-gradient-to-br from-purple-50 to-violet-100 border-0 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-violet-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <CardBody className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-purple-700">
                  {creneauxStats.totalReserves}
                </div>
                <div className="text-sm text-purple-600 font-medium">Créneaux réservés</div>
              </div>
            </div>
            <div className="w-full bg-purple-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${creneauxStats.totalCount > 0 ? (creneauxStats.totalReserves / creneauxStats.totalCount) * 100 : 0}%` }}
              ></div>
            </div>
          </CardBody>
        </Card>

        <Card className="group relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 border-0 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <CardBody className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-blue-700">
                  {creneauxStats.totalCount}
                </div>
                <div className="text-sm text-blue-600 font-medium">Total créneaux</div>
              </div>
            </div>
            <div className="w-full bg-blue-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: '90%' }}
              ></div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-lg p-2 mb-8 border border-gray-100">
        <div className="flex overflow-x-auto">
          <button
            onClick={() => setActiveTab('demandes')}
            className={`flex-1 min-w-0 px-6 py-4 font-semibold text-sm rounded-lg transition-all duration-300 whitespace-nowrap ${
              activeTab === 'demandes'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Demandes ({demandes.length})
            </div>
          </button>
          <button
            onClick={() => setActiveTab('historique')}
            className={`flex-1 min-w-0 px-6 py-4 font-semibold text-sm rounded-lg transition-all duration-300 whitespace-nowrap ${
              activeTab === 'historique'
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              Historique ({historique.length})
            </div>
          </button>
          <button
            onClick={() => setActiveTab('creneaux')}
            className={`flex-1 min-w-0 px-6 py-4 font-semibold text-sm rounded-lg transition-all duration-300 whitespace-nowrap ${
              activeTab === 'creneaux'
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Créneaux
            </div>
          </button>
          <button
            onClick={() => setActiveTab('generer')}
            className={`flex-1 min-w-0 px-6 py-4 font-semibold text-sm rounded-lg transition-all duration-300 whitespace-nowrap ${
              activeTab === 'generer'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:text-amber-600 hover:bg-amber-50'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
              Générer Créneaux
            </div>
          </button>
        </div>
      </div>

      {/* Demandes Tab */}
      {activeTab === 'demandes' && (
        <div className="space-y-6">
          {demandes.length === 0 ? (
            <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-0 shadow-lg">
              <CardBody className="p-12">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg mx-auto mb-6">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Aucune demande en attente</h3>
                  <p className="text-gray-600">Toutes les demandes de rendez-vous ont été traitées !</p>
                </div>
              </CardBody>
            </Card>
          ) : (
            demandes.map((demande) => (
              <Card key={demande.id} className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardBody className="relative p-6">
                  <div className="flex justify-between items-start gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                            {demande.motif || 'Service SAV'}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            {demande.reclamationId ? (
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                </svg>
                                Réclamation #{demande.reclamationId}
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-blue-600">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                RDV indépendant
                              </span>
                            )}
                            <span className="text-gray-400">•</span>
                            <span>Client: {demande.clientPrenom && demande.clientNom ? `${demande.clientPrenom} ${demande.clientNom}` : `ID: ${demande.clientId}`}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Affichage du créneau sélectionné par le client */}
                      {demande.creneau ? (
                        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                          <div className="flex items-center gap-2 mb-2">
                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="text-sm font-semibold text-green-700">Créneau sélectionné par le client</div>
                          </div>
                          <div className="text-sm text-gray-900 font-medium mb-1">
                            {new Date(demande.creneau.dateDebut).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                          </div>
                          <div className="text-sm text-gray-600 mb-1">
                            🕐 {new Date(demande.creneau.dateDebut).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {new Date(demande.creneau.dateFin).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <div className="text-sm text-gray-600">
                            👨‍🔧 Technicien: {demande.creneau.technicienNom || `Tech #${demande.creneau.technicienId}`}
                          </div>
                        </div>
                      ) : demande.creneauId ? (
                        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                          <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="text-sm text-amber-700">Créneau ID #{demande.creneauId} (détails non chargés)</div>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                          <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="text-sm text-red-700">Aucun créneau sélectionné</div>
                          </div>
                        </div>
                      )}
                      
                      {demande.commentaire && (
                        <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                          <div className="flex items-center gap-2 mb-1">
                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <span className="text-sm font-medium text-gray-700">Commentaire</span>
                          </div>
                          <p className="text-sm text-gray-600 italic">"{demande.commentaire}"</p>
                        </div>
                      )}
                      <div className="mt-3 text-xs text-gray-500 flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Créée le {new Date(demande.createdAt || demande.dateCreation || '').toLocaleString('fr-FR')}
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 min-w-0">
                      <Button
                        onClick={() => handleAccepterDemande(demande)}
                        disabled={!demande.creneauId}
                        className={`w-full font-semibold py-3 px-4 rounded-xl shadow-md transition-all duration-300 transform hover:scale-105 ${
                          demande.creneauId
                            ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-green-200 hover:shadow-green-300'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Accepter
                        </div>
                      </Button>
                      <Button
                        onClick={() => { setDemandeToRefuse(demande); setShowRefusModal(true); }}
                        className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-red-200 hover:shadow-red-300 transition-all duration-300 transform hover:scale-105"
                      >
                        <div className="flex items-center justify-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Refuser
                        </div>
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Historique Tab */}
      {activeTab === 'historique' && (
        <div className="space-y-4">
          {historique.length === 0 ? (
            <Card>
              <CardBody>
                <div className="bg-bodydark1/20 border border-bodydark1/30 rounded-xl p-6 text-center">
                  <span className="text-4xl mb-2 block">📭</span>
                  <p className="text-bodydark2 font-medium">Aucun historique de RDV</p>
                </div>
              </CardBody>
            </Card>
          ) : (
            historique.map((demande) => (
              <Card key={demande.id}>
                <CardBody>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-medium text-black text-lg">
                          {demande.motif || 'Service SAV'}
                        </span>
                        <StatusBadge status={demande.statut} />
                      </div>
                      <div className="text-sm text-bodydark2 mt-1">
                        {demande.reclamationId ? (
                          <span>🔗 Réclamation #{demande.reclamationId}</span>
                        ) : (
                          <span className="text-primary">📅 RDV indépendant</span>
                        )}
                        <span className="mx-2">•</span>
                        Client: {demande.clientPrenom && demande.clientNom ? `${demande.clientPrenom} ${demande.clientNom}` : `ID: ${demande.clientId}`}
                      </div>
                      <div className="text-sm text-bodydark2 mt-2">
                        <strong>Date souhaitée:</strong> {new Date(demande.dateSouhaitee || demande.datePreferee || '').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                      {demande.creneau && (
                        <div className="text-sm text-success mt-1">
                          ✅ Créneau: {new Date(demande.creneau.dateDebut).toLocaleString('fr-FR')} avec {demande.creneau.technicienNom}
                        </div>
                      )}
                      {demande.commentaire && (
                        <div className="text-sm text-bodydark2 mt-1 italic">
                          💬 "{demande.commentaire}"
                        </div>
                      )}
                    </div>
                    <div className="text-right text-xs text-bodydark2">
                      <div>Créée: {new Date(demande.createdAt || '').toLocaleDateString('fr-FR')}</div>
                      {demande.traiteeAt && (
                        <div>Traitée: {new Date(demande.traiteeAt).toLocaleDateString('fr-FR')}</div>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Créneaux Tab */}
      {activeTab === 'creneaux' && (
        <Card>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-gray-2 text-left">
                    <th className="px-6 py-4 font-medium text-black">Date/Heure</th>
                    <th className="px-6 py-4 font-medium text-black text-center">Technicien</th>
                    <th className="px-6 py-4 font-medium text-black text-center">Fin</th>
                    <th className="px-6 py-4 font-medium text-black text-center">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {creneaux.map((creneau) => (
                    <tr key={creneau.id} className="border-b border-stroke hover:bg-gray-2">
                      <td className="px-6 py-4 text-sm font-medium text-black">
                        {new Date(creneau.dateDebut).toLocaleString('fr-FR')}
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-bodydark2">
                        {creneau.technicienNom || `Tech #${creneau.technicienId}`}
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-bodydark2">
                        {new Date(creneau.dateFin).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <StatusBadge status={creneau.estReserve ? 'Réservé' : 'Libre'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {creneauxStats.totalPages > 1 && (
              <div className="p-4 border-t border-stroke flex items-center justify-between">
                <div className="text-sm text-bodydark2">
                  Page {currentPage} sur {creneauxStats.totalPages} ({creneauxStats.totalCount} créneaux)
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => fetchCreneauxPage(1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-300 transform hover:scale-105 ${
                      currentPage === 1
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md shadow-blue-200 hover:shadow-blue-300'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                      </svg>
                      Début
                    </div>
                  </Button>
                  <Button
                    onClick={() => fetchCreneauxPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-300 transform hover:scale-105 ${
                      currentPage === 1
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md shadow-blue-200 hover:shadow-blue-300'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Précédent
                    </div>
                  </Button>
                  <span className="px-4 py-2 text-sm font-medium bg-gray-100 rounded-lg border">
                    {currentPage} / {creneauxStats.totalPages}
                  </span>
                  <Button
                    onClick={() => fetchCreneauxPage(currentPage + 1)}
                    disabled={currentPage >= creneauxStats.totalPages}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-300 transform hover:scale-105 ${
                      currentPage >= creneauxStats.totalPages
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md shadow-blue-200 hover:shadow-blue-300'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      Suivant
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchCreneauxPage(creneauxStats.totalPages)}
                    disabled={currentPage >= creneauxStats.totalPages}
                  >
                    Fin ⏭
                  </Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {/* Générer Tab */}
      {activeTab === 'generer' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <h2 className="text-lg font-semibold text-black">Générer des Créneaux Automatiquement</h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="form-label">Technicien ID</label>
                <input
                  type="number"
                  min="1"
                  value={genTechnicienId}
                  onChange={(e) => setGenTechnicienId(parseInt(e.target.value))}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Durée créneau (min)</label>
                <select
                  value={genDuree}
                  onChange={(e) => setGenDuree(parseInt(e.target.value))}
                  className="form-select"
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 heure</option>
                  <option value={90}>1h30</option>
                  <option value={120}>2 heures</option>
                </select>
              </div>
              <div>
                <label className="form-label">Date début</label>
                <input
                  type="date"
                  value={genDateDebut}
                  onChange={(e) => setGenDateDebut(e.target.value)}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Date fin</label>
                <input
                  type="date"
                  value={genDateFin}
                  onChange={(e) => setGenDateFin(e.target.value)}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Heure début</label>
                <select
                  value={genHeureDebut}
                  onChange={(e) => setGenHeureDebut(parseInt(e.target.value))}
                  className="form-select"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 6).map((h) => (
                    <option key={h} value={h}>{h}h00</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Heure fin</label>
                <select
                  value={genHeureFin}
                  onChange={(e) => setGenHeureFin(parseInt(e.target.value))}
                  className="form-select"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 12).map((h) => (
                    <option key={h} value={h}>{h}h00</option>
                  ))}
                </select>
              </div>
            </div>

            <Button
              onClick={handleGenererCreneaux}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl shadow-md shadow-purple-200 hover:shadow-purple-300 transition-all duration-300 transform hover:scale-105"
            >
              <div className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Générer les Créneaux
              </div>
            </Button>
          </CardBody>
        </Card>
      )}

      {/* Modal Refus */}
      {showRefusModal && demandeToRefuse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <h2 className="text-xl font-bold text-black">Refuser la Demande</h2>
            </CardHeader>
            <CardBody>
              <div className="mb-4">
                <p className="text-bodydark2">Demande #{demandeToRefuse.id}</p>
                <p className="text-sm text-black font-medium mt-1">{demandeToRefuse.motif}</p>
              </div>
              
              <div className="mb-4">
                <label className="form-label">Raison du refus *</label>
                <textarea
                  value={refusRaison}
                  onChange={(e) => setRefusRaison(e.target.value)}
                  className="form-input"
                  rows={3}
                  placeholder="Expliquer la raison du refus..."
                />
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={handleRefuserDemande}
                  disabled={!refusRaison.trim()}
                  className={`flex-1 font-semibold py-3 px-4 rounded-xl shadow-md transition-all duration-300 transform hover:scale-105 ${
                    refusRaison.trim()
                      ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-red-200 hover:shadow-red-300'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Confirmer le Refus
                  </div>
                </Button>
                <Button
                  onClick={() => { setShowRefusModal(false); setDemandeToRefuse(null); setRefusRaison(''); }}
                  className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-gray-200 hover:shadow-gray-300 transition-all duration-300 transform hover:scale-105"
                >
                  <div className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Annuler
                  </div>
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};

export default RdvManagementPage;
