import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { clientsApi } from '../../api/clients';
import { reclamationsApi } from '../../api/reclamations';
import { articlesAchetesApi } from '../../api/articlesAchetes';
import StatusBadge from '../../components/common/StatusBadge';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import { formatDate } from '../../utils/formatters';
import { Icons } from '../../components/common/Icon';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const ClientDashboard = () => {
  const { data: profile } = useQuery({
    queryKey: ['client-profile'],
    queryFn: () => clientsApi.getMyProfile(),
  });

  const { data: reclamations } = useQuery({
    queryKey: ['my-reclamations'],
    queryFn: () => reclamationsApi.getMyReclamations(),
  });

  const { data: articles} = useQuery({
    queryKey: ['my-articles'],
    queryFn: () => articlesAchetesApi.getMyArticles(),
  });

 

  const recentReclamations = reclamations?.data?.slice(0, 5) || [];
  const recentArticles = articles?.data?.slice(0, 5) || [];
  const articlesEnGarantie = articles?.data?.filter((a) => a.sousGarantie).length || 0;
  const reclamationsEnCours = reclamations?.data?.filter((r) => r.statut === 'EnCours' || r.statut === 'EnAttente').length || 0;

  // Données pour le PieChart - Répartition des réclamations par statut
  const reclamationsByStatus = [
    { name: 'En attente', value: reclamations?.data?.filter((r) => r.statut === 'EnAttente').length || 0, color: '#0A54CF' }, // accent-500
    { name: 'En cours', value: reclamations?.data?.filter((r) => r.statut === 'EnCours').length || 0, color: '#36a8ff' }, // accent-400
    { name: 'Résolues', value: reclamations?.data?.filter((r) => r.statut === 'Resolue').length || 0, color: '#7cc8ff' }, // accent-300
    { name: 'Rejetées', value: reclamations?.data?.filter((r) => r.statut === 'Rejetee').length || 0, color: '#EF4444' }, // rouge pour rejet
  ].filter(item => item.value > 0);

  // Données pour l'AreaChart - Historique des réclamations par mois (6 derniers mois)
  const getMonthlyReclamations = () => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('fr-FR', { month: 'short' });
      const year = date.getFullYear();
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const count = reclamations?.data?.filter((r) => {
        const recDate = new Date(r.dateCreation);
        return recDate >= monthStart && recDate <= monthEnd;
      }).length || 0;

      months.push({
        name: `${monthName} ${year}`,
        reclamations: count,
      });
    }
    return months;
  };

  const monthlyData = getMonthlyReclamations();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Section Modernisée */}
        <div className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 rounded-2xl shadow-xl border border-blue-100 p-8 transform hover:scale-[1.02] transition-all duration-300">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Bienvenue{profile?.data ? `, ${profile.data.prenom}` : ''} ! 👋
              </h1>
              <p className="text-lg text-gray-600 flex items-center gap-2">
                <Icons.User className="w-5 h-5 text-blue-500" />
                Voici un aperçu de votre activité sur SAV Pro
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Votre profil</p>
              <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold shadow-lg bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700 border border-emerald-200">
                <div className="w-2 h-2 rounded-full mr-2 bg-emerald-500"></div>
                Client actif
              </div>
            </div>
          </div>
        </div>
        {/* Stats Cards Modernisées */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium uppercase tracking-wide">Articles achetés</p>
                <p className="text-3xl font-bold mt-2">{articles?.data?.length || 0}</p>
                <p className="text-blue-200 text-sm mt-1">Total de vos achats</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.Check className="w-8 h-8 text-blue-300" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-400 to-green-500 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium uppercase tracking-wide">Sous garantie</p>
                <p className="text-3xl font-bold mt-2">{articlesEnGarantie}</p>
                <p className="text-emerald-200 text-sm mt-1">Articles couverts</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.User className="w-8 h-8 text-emerald-300" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium uppercase tracking-wide">Réclamations</p>
                <p className="text-3xl font-bold mt-2">{reclamations?.data?.length || 0}</p>
                <p className="text-purple-200 text-sm mt-1">Total déposées</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.Settings className="w-8 h-8 text-purple-300" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-100 text-sm font-medium uppercase tracking-wide">En cours</p>
                <p className="text-3xl font-bold mt-2">{reclamationsEnCours}</p>
                <p className="text-amber-200 text-sm mt-1">Réclamations actives</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.Add className="w-8 h-8 text-amber-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Section Separator */}
        <div className="relative py-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
          </div>
          <div className="relative flex justify-center">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-full shadow-lg">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span className="text-sm font-bold uppercase tracking-wider">Analyse Détaillée</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section Modernisée */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Pie Chart - Répartition des réclamations */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Icons.Settings className="w-6 h-6" />
                </div>
                Répartition de vos réclamations
              </h3>
            </div>
            <div className="p-6">
              {reclamationsByStatus.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="p-4 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                    <svg className="w-10 h-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Aucune donnée</h3>
                  <p className="text-gray-600 text-center">Vous n'avez pas encore déposé de réclamations.</p>
                </div>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={reclamationsByStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {reclamationsByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                        }}
                        formatter={(value: number, name: string) => [`${value} réclamation(s)`, name]}
                      />
                      <Legend
                        verticalAlign="bottom"
                        height={36}
                        formatter={(value: string) => <span className="text-sm text-black">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Area Chart - Évolution des réclamations */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Icons.Add className="w-6 h-6" />
                </div>
                Évolution de vos réclamations
              </h3>
            </div>
            <div className="p-6">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorReclamations" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                      axisLine={{ stroke: '#e5e7eb' }}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                      }}
                      formatter={(value: number) => [`${value} réclamation(s)`, 'Total']}
                    />
                    <Area
                      type="monotone"
                      dataKey="reclamations"
                      stroke="#10b981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorReclamations)"
                      name="Réclamations"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Reclamations */}
        <Card>
          <CardHeader
            title="Réclamations récentes"
            action={
              <Link
                to="/client/reclamations"
                className="text-sm font-medium text-accent-600 hover:text-accent-700 flex items-center gap-1"
              >
                Voir tout
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            }
          />
          <CardBody className="p-0">
            {recentReclamations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4">
                <div className="w-16 h-16 rounded-full bg-gray-2 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-bodydark2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <p className="text-bodydark2 text-sm">Aucune réclamation</p>
                <Link
                  to="/client/reclamations"
                  className="mt-4 text-sm font-medium text-accent-600 hover:text-accent-700"
                >
                  Créer une réclamation
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-stroke">
                {recentReclamations.map((reclamation) => (
                  <Link
                    key={reclamation.id}
                    to={`/client/reclamations/${reclamation.id}`}
                    className="flex items-center justify-between p-4 hover:bg-gray-2 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                          <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-black truncate">
                            Réclamation #{reclamation.id}
                          </p>
                          <p className="text-xs text-bodydark2 truncate mt-0.5">
                            {reclamation.description}
                          </p>
                          <p className="text-xs text-bodydark2 mt-1">
                            {formatDate(reclamation.dateCreation)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="ml-4 flex-shrink-0">
                      <StatusBadge status={reclamation.statut} size="sm" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Recent Articles */}
        <Card>
          <CardHeader
            title="Articles récents"
            action={
              <Link
                to="/client/articles"
                className="text-sm font-medium text-accent-600 hover:text-accent-700 flex items-center gap-1"
              >
                Voir tout
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            }
          />
          <CardBody className="p-0">
            {recentArticles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4">
                <div className="w-16 h-16 rounded-full bg-gray-2 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-bodydark2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <p className="text-bodydark2 text-sm">Aucun article enregistré</p>
              </div>
            ) : (
              <div className="divide-y divide-stroke">
                {recentArticles.map((article) => (
                  <div
                    key={article.id}
                    className="flex items-center justify-between p-4 hover:bg-gray-2 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gray-2 flex items-center justify-center">
                        <svg className="w-5 h-5 text-bodydark2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-black truncate">
                          {article.articleNom}
                        </p>
                        <p className="text-xs text-bodydark2 mt-0.5">
                          Ref: {article.articleReference}
                        </p>
                        <p className="text-xs text-bodydark2 mt-1">
                          Acheté le {formatDate(article.dateAchat)}
                        </p>
                      </div>
                    </div>
                    <div className="ml-4 flex-shrink-0">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                          article.sousGarantie
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {article.sousGarantie ? '✔ Garantie' : '✗ Hors garantie'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
      </div>
    </div>
  );
};

export default ClientDashboard;

