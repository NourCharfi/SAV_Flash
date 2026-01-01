import { useState, useEffect } from 'react';
import { stockApi, StockStats, MouvementStock } from '../../api/newFeatures';
import ErrorMessage from '../../components/common/ErrorMessage';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { Icons } from '../../components/common/Icon';

interface PieceDetachee {
  id: number;
  articleId: number;
  nom: string;
  reference: string;
  prix: number;
  stock: number;
  estEnAlerte?: boolean; // Calculé par le backend
}

const StockManagementPage = () => {
  const [pieces, setPieces] = useState<PieceDetachee[]>([]);
  const [stats, setStats] = useState<StockStats | null>(null);
  const [lowStockPieces, setLowStockPieces] = useState<PieceDetachee[]>([]);
  const [selectedPiece, setSelectedPiece] = useState<PieceDetachee | null>(null);
  const [mouvements, setMouvements] = useState<MouvementStock[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [addStockModal, setAddStockModal] = useState(false);
  const [addQuantite, setAddQuantite] = useState(1);
  const [activeTab, setActiveTab] = useState<'all' | 'alerts' | 'stats'>('all');

  const fetchData = async () => {
    try {
      setError(null);
      
      const [piecesRes, statsRes, lowStockRes] = await Promise.all([
        stockApi.getAllPieces(),
        stockApi.getStats(),
        stockApi.getLowStock(10)
      ]);
      
      setPieces(piecesRes.data.data || []);
      setStats(statsRes.data.data);
      setLowStockPieces(lowStockRes.data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleViewMouvements = async (piece: PieceDetachee) => {
    try {
      setSelectedPiece(piece);
      const response = await stockApi.getMouvements(piece.id);
      setMouvements(response.data.data || []);
    } catch (err) {
      setError('Erreur lors du chargement des mouvements');
    }
  };

  const handleAddStock = async () => {
    if (!selectedPiece) return;
    
    try {
      await stockApi.addStock(selectedPiece.id, addQuantite);
      setAddStockModal(false);
      setAddQuantite(1);
      setSelectedPiece(null);
      await fetchData();
    } catch (err) {
      setError('Erreur lors de l\'ajout de stock');
    }
  };

  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
      <PageHeader
        title="Gestion du Stock"
        breadcrumb={[
          { label: 'Articles', path: '/responsable/articles-dashboard' },
          { label: 'Stock' }
        ]}
        subtitle="Gérez les pièces détachées et le stock"
        icon={
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
        }
      />

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-500/10 via-accent-400/5 to-accent-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardBody className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-accent-100/50 group-hover:bg-accent-200/50 transition-colors duration-300">
                  <Icons.Settings size="lg" color="accent" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-accent-800">
                    {stats.totalPieces}
                  </div>
                  <div className="text-sm text-accent-600 font-medium">Total Pièces</div>
                </div>
              </div>
              <div className="w-full bg-accent-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-accent-500 to-accent-600 h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: '90%' }}
                ></div>
              </div>
            </CardBody>
          </Card>

          <Card className="group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-green-400/5 to-green-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardBody className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-green-100/50 group-hover:bg-green-200/50 transition-colors duration-300">
                  <Icons.Check size="lg" color="success" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-green-800">
                    {stats.totalStockItems}
                  </div>
                  <div className="text-sm text-green-600 font-medium">Items en Stock</div>
                </div>
              </div>
              <div className="w-full bg-green-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${stats.totalPieces > 0 ? (stats.totalStockItems / stats.totalPieces) * 100 : 0}%` }}
                ></div>
              </div>
            </CardBody>
          </Card>

          <Card className="group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-blue-400/5 to-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardBody className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-blue-100/50 group-hover:bg-blue-200/50 transition-colors duration-300">
                  <Icons.User size="lg" color="primary" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-800">
                    {stats.valeurTotaleStock.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                  </div>
                  <div className="text-sm text-blue-600 font-medium">Valeur Stock</div>
                </div>
              </div>
              <div className="w-full bg-blue-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: '85%' }}
                ></div>
              </div>
            </CardBody>
          </Card>

          <Card className="group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-amber-400/5 to-amber-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardBody className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-amber-100/50 group-hover:bg-amber-200/50 transition-colors duration-300">
                  <Icons.Close size="lg" color="warning" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-amber-800">
                    {stats.piecesEnAlerte}
                  </div>
                  <div className="text-sm text-amber-600 font-medium">En Alerte</div>
                </div>
              </div>
              <div className="w-full bg-amber-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-amber-500 to-amber-600 h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${stats.totalPieces > 0 ? (stats.piecesEnAlerte / stats.totalPieces) * 100 : 0}%` }}
                ></div>
              </div>
            </CardBody>
          </Card>

          <Card className="group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 via-red-400/5 to-red-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardBody className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-red-100/50 group-hover:bg-red-200/50 transition-colors duration-300">
                  <Icons.Delete size="lg" color="danger" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-red-800">
                    {stats.piecesRuptureStock}
                  </div>
                  <div className="text-sm text-red-600 font-medium">Rupture</div>
                </div>
              </div>
              <div className="w-full bg-red-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-red-500 to-red-600 h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${stats.totalPieces > 0 ? (stats.piecesRuptureStock / stats.totalPieces) * 100 : 0}%` }}
                ></div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <div className="flex mb-8 bg-gradient-to-r from-indigo-50 to-purple-50/30 rounded-2xl p-2 shadow-lg border border-indigo-100">
        <button
          onClick={() => setActiveTab('all')}
          className={`flex items-center gap-3 px-6 py-4 font-semibold transition-all duration-300 rounded-xl flex-1 justify-center ${
            activeTab === 'all'
              ? 'bg-white shadow-lg text-indigo-700 border-2 border-indigo-300 transform scale-105'
              : 'text-gray-600 hover:text-indigo-600 hover:bg-white/70'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-md transition-all duration-300 ${
            activeTab === 'all' ? 'bg-gradient-to-br from-indigo-500 to-purple-500 scale-110' : 'bg-gradient-to-br from-gray-100 to-gray-200'
          }`}>
            <svg className={`w-5 h-5 ${activeTab === 'all' ? 'text-white' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold">Toutes les pièces</div>
            <div className={`text-xs ${activeTab === 'all' ? 'text-indigo-600' : 'text-gray-500'}`}>{pieces.length} pièces</div>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('alerts')}
          className={`flex items-center gap-3 px-6 py-4 font-semibold transition-all duration-300 rounded-xl flex-1 justify-center ${
            activeTab === 'alerts'
              ? 'bg-white shadow-lg text-amber-700 border-2 border-amber-300 transform scale-105'
              : 'text-gray-600 hover:text-amber-600 hover:bg-white/70'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-md transition-all duration-300 ${
            activeTab === 'alerts' ? 'bg-gradient-to-br from-amber-500 to-orange-500 scale-110' : 'bg-gradient-to-br from-gray-100 to-gray-200'
          }`}>
            <svg className={`w-5 h-5 ${activeTab === 'alerts' ? 'text-white' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold">Alertes stock</div>
            <div className={`text-xs ${activeTab === 'alerts' ? 'text-amber-600' : 'text-gray-500'}`}>{lowStockPieces.length} alertes</div>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('stats')}
          className={`flex items-center gap-3 px-6 py-4 font-semibold transition-all duration-300 rounded-xl flex-1 justify-center ${
            activeTab === 'stats'
              ? 'bg-white shadow-lg text-purple-700 border-2 border-purple-300 transform scale-105'
              : 'text-gray-600 hover:text-purple-600 hover:bg-white/70'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-md transition-all duration-300 ${
            activeTab === 'stats' ? 'bg-gradient-to-br from-purple-500 to-pink-500 scale-110' : 'bg-gradient-to-br from-gray-100 to-gray-200'
          }`}>
            <svg className={`w-5 h-5 ${activeTab === 'stats' ? 'text-white' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold">Statistiques</div>
            <div className={`text-xs ${activeTab === 'stats' ? 'text-purple-600' : 'text-gray-500'}`}>Détails</div>
          </div>
        </button>
      </div>

      {/* All Pieces Tab */}
      {activeTab === 'all' && (
        <Card className="group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-indigo-400/3 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="relative z-10 pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-black">📦 Toutes les Pièces</h2>
                  <p className="text-sm text-gray-600 mt-1">Gestion complète de votre inventaire</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-indigo-600">{pieces.length}</div>
                <div className="text-sm text-gray-600">pièces totales</div>
              </div>
            </div>
          </CardHeader>
          <CardBody className="relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {pieces.map((piece) => (
                <Card key={piece.id} className="group relative overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border-0 shadow-md">
                  <div className={`absolute inset-0 ${
                    piece.stock === 0
                      ? 'bg-gradient-to-br from-red-500/10 via-red-400/5 to-red-600/10'
                      : piece.estEnAlerte
                      ? 'bg-gradient-to-br from-amber-500/10 via-amber-400/5 to-amber-600/10'
                      : 'bg-gradient-to-br from-green-500/10 via-green-400/5 to-green-600/10'
                  } opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

                  <CardBody className="relative z-10 p-6">
                    {/* Header avec icône et référence */}
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${
                        piece.stock === 0
                          ? 'bg-gradient-to-br from-red-500 to-red-600'
                          : piece.estEnAlerte
                          ? 'bg-gradient-to-br from-amber-500 to-amber-600'
                          : 'bg-gradient-to-br from-green-500 to-green-600'
                      }`}>
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                          Réf: {piece.reference}
                        </div>
                      </div>
                    </div>

                    {/* Nom de la pièce */}
                    <h3 className="text-lg font-bold text-black mb-3 line-clamp-2 group-hover:text-indigo-600 transition-colors duration-300">
                      {piece.nom}
                    </h3>

                    {/* Informations principales */}
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                            <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                          </div>
                          <span className="text-sm font-medium text-gray-700">Stock</span>
                        </div>
                        <div className="text-right">
                          <div className={`text-xl font-bold ${
                            piece.stock === 0 ? 'text-red-600' : piece.estEnAlerte ? 'text-amber-600' : 'text-green-600'
                          }`}>
                            {piece.stock}
                          </div>
                          <div className={`text-xs px-2 py-1 rounded-full ${
                            piece.stock === 0
                              ? 'bg-red-100 text-red-700'
                              : piece.estEnAlerte
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {piece.stock === 0 ? 'Rupture' : piece.estEnAlerte ? 'Alerte' : 'OK'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                            </svg>
                          </div>
                          <span className="text-sm font-medium text-gray-700">Prix</span>
                        </div>
                        <div className="text-lg font-bold text-blue-600">
                          {piece.prix.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-4 border-t border-gray-100">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 hover:bg-green-50 hover:border-green-300 transition-colors duration-200"
                        onClick={() => { setSelectedPiece(piece); setAddStockModal(true); }}
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        + Stock
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 hover:bg-blue-50 hover:border-blue-300 transition-colors duration-200"
                        onClick={() => handleViewMouvements(piece)}
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        Historique
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Alerts Tab */}
      {activeTab === 'alerts' && (
        <Card className="group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-amber-400/3 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="relative z-10 pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-black">⚠️ Alertes Stock</h2>
                  <p className="text-sm text-gray-600 mt-1">Pièces nécessitant une attention immédiate</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-amber-600">{lowStockPieces.length}</div>
                <div className="text-sm text-gray-600">pièces en alerte</div>
              </div>
            </div>
          </CardHeader>
          <CardBody className="relative z-10">
            {lowStockPieces.length === 0 ? (
              <Card className="group relative overflow-hidden border-2 border-dashed border-green-200">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-green-400/5 to-green-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardBody className="relative z-10 p-12 text-center">
                  <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg mx-auto mb-6">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-black mb-3">🎉 Stock en parfait état !</h3>
                  <p className="text-gray-600 text-lg">Aucune pièce ne nécessite de réapprovisionnement pour le moment.</p>
                  <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-green-700 font-medium">Votre gestion des stocks est optimale !</p>
                  </div>
                </CardBody>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lowStockPieces.map((piece) => (
                  <Card key={piece.id} className="group relative overflow-hidden border-l-4 border-amber-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-amber-400/5 to-amber-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    <CardBody className="relative z-10 p-6">
                      {/* Header avec icône d'alerte */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                          </svg>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded-full">
                            Réf: {piece.reference}
                          </div>
                        </div>
                      </div>

                      {/* Nom de la pièce */}
                      <h3 className="text-lg font-bold text-black mb-4 line-clamp-2">
                        {piece.nom}
                      </h3>

                      {/* Informations de stock */}
                      <div className="bg-amber-50 rounded-lg p-4 mb-4 border border-amber-200">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                              <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                              </svg>
                            </div>
                            <span className="text-sm font-medium text-amber-800">Stock actuel</span>
                          </div>
                          <div className="text-2xl font-bold text-amber-600">
                            {piece.stock}
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
                              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                              </svg>
                            </div>
                            <span className="text-sm font-medium text-red-800">Seuil minimum</span>
                          </div>
                          <div className="text-lg font-bold text-red-600">
                            10
                          </div>
                        </div>

                        <div className="w-full bg-amber-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-amber-500 to-amber-600 h-2 rounded-full transition-all duration-1000 ease-out"
                            style={{ width: `${Math.min((piece.stock / 10) * 100, 100)}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-amber-700 mt-1 text-center">
                          Seuil recommandé: 10 unités
                        </div>
                      </div>

                      {/* Prix */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                            <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                            </svg>
                          </div>
                          <span className="text-sm font-medium text-gray-700">Prix unitaire</span>
                        </div>
                        <div className="text-lg font-bold text-purple-600">
                          {piece.prix.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                        </div>
                      </div>

                      {/* Action */}
                      <Button
                        variant="primary"
                        className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                        onClick={() => { setSelectedPiece(piece); setAddStockModal(true); }}
                      >
                        <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Réapprovisionner
                      </Button>
                    </CardBody>
                  </Card>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {/* Stats Tab */}
      {activeTab === 'stats' && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pièces les plus utilisées */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-black">🔥 Pièces les Plus Utilisées</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                {stats.piecesLesPlusUtilisees.map((piece, idx) => (
                  <div key={piece.id} className="flex items-center justify-between border-b border-stroke pb-2">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                        idx === 0 ? 'bg-warning' : idx === 1 ? 'bg-bodydark' : idx === 2 ? 'bg-warning/70' : 'bg-bodydark2'
                      }`}>
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-medium text-black">{piece.nom}</div>
                        <div className="text-xs text-bodydark2">{piece.reference}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-black">{piece.nombreUtilisations} utilisations</div>
                      <div className="text-xs text-bodydark2">Stock: {piece.stockActuel}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          {/* Mouvements récents */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-black">📋 Mouvements Récents</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                {stats.mouvementsRecents.map((mvt) => (
                  <div key={mvt.id} className="flex items-center justify-between border-b border-stroke pb-2">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${
                        mvt.typeMouvement === 'Entree' ? 'bg-meta-3' : mvt.typeMouvement === 'Sortie' ? 'bg-meta-1' : 'bg-primary'
                      }`}>
                        {mvt.typeMouvement === 'Entree' ? '+' : mvt.typeMouvement === 'Sortie' ? '-' : '~'}
                      </span>
                      <div>
                        <div className="font-medium text-black">{mvt.pieceNom}</div>
                        <div className="text-xs text-bodydark2">
                          {new Date(mvt.dateMouvement).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    </div>
                    <div className={`font-semibold ${
                      mvt.typeMouvement === 'Entree' ? 'text-meta-3' : mvt.typeMouvement === 'Sortie' ? 'text-meta-1' : 'text-primary'
                    }`}>
                      {mvt.typeMouvement === 'Entree' ? '+' : mvt.typeMouvement === 'Sortie' ? '-' : ''}{mvt.quantite}
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Add Stock Modal */}
      {addStockModal && selectedPiece && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <h2 className="text-xl font-bold text-black">Ajouter du Stock</h2>
            </CardHeader>
            <CardBody>
              <p className="text-bodydark2 mb-4">
                Pièce: <strong className="text-black">{selectedPiece.nom}</strong> ({selectedPiece.reference})
              </p>
              <p className="text-bodydark2 mb-4">Stock actuel: <strong className="text-black">{selectedPiece.stock}</strong></p>
              
              <div className="mb-4">
                <label className="form-label">Quantité à ajouter</label>
                <input
                  type="number"
                  min="1"
                  value={addQuantite}
                  onChange={(e) => setAddQuantite(parseInt(e.target.value) || 1)}
                  className="form-input"
                />
              </div>

              <div className="flex gap-4">
                <Button
                  variant="success"
                  className="flex-1"
                  onClick={handleAddStock}
                >
                  Confirmer
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => { setAddStockModal(false); setSelectedPiece(null); }}
                >
                  Annuler
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Mouvements Modal */}
      {selectedPiece && mouvements.length > 0 && !addStockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl mx-4 max-h-[80vh] overflow-auto">
            <CardHeader>
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-black">Historique des Mouvements</h2>
                <button
                  onClick={() => { setSelectedPiece(null); setMouvements([]); }}
                  className="text-bodydark2 hover:text-black"
                >
                  ❌
                </button>
              </div>
            </CardHeader>
            <CardBody className="p-0">
              <p className="text-bodydark2 px-6 py-4">
                Pièce: <strong className="text-black">{selectedPiece.nom}</strong>
              </p>
              
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-gray-2 text-left">
                    <th className="px-4 py-3 font-medium text-black">Date</th>
                    <th className="px-4 py-3 font-medium text-black text-center">Type</th>
                    <th className="px-4 py-3 font-medium text-black text-center">Qté</th>
                    <th className="px-4 py-3 font-medium text-black text-center">Avant</th>
                    <th className="px-4 py-3 font-medium text-black text-center">Après</th>
                    <th className="px-4 py-3 font-medium text-black">Raison</th>
                  </tr>
                </thead>
                <tbody>
                  {mouvements.map((mvt) => (
                    <tr key={mvt.id} className="border-b border-stroke">
                      <td className="px-4 py-3 text-sm text-bodydark2">
                        {new Date(mvt.dateMouvement).toLocaleString('fr-FR')}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={mvt.typeMouvement} />
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-black">
                        {mvt.typeMouvement === 'Entree' ? '+' : '-'}{mvt.quantite}
                      </td>
                      <td className="px-4 py-3 text-center text-bodydark2">{mvt.stockAvant}</td>
                      <td className="px-4 py-3 text-center text-black font-medium">{mvt.stockApres}</td>
                      <td className="px-4 py-3 text-sm text-bodydark2">{mvt.raison || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};

export default StockManagementPage;
