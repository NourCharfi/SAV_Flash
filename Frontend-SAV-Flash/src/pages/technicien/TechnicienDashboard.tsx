import { useQuery } from '@tanstack/react-query';
import { interventionsApi } from '../../api/interventions';
import { techniciensApi } from '../../api/techniciens';
import { Icons } from '../../components/common/Icon';
import { InterventionDto } from '../../types';
import { PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, ResponsiveContainer } from 'recharts';

const TechnicienDashboard = () => {

  // Récupérer les informations du technicien
  const { data: technicien } = useQuery({
    queryKey: ['technicien-profile'],
    queryFn: () => techniciensApi.getMyProfile(),
  });

  // Récupérer les interventions du technicien
  const { data: interventions, isLoading } = useQuery({
    queryKey: ['interventions', 'my-interventions'],
    queryFn: () => interventionsApi.getMyInterventions(),
  });

  // Statistiques améliorées
  const totalInterventions = interventions?.data?.length || 0;
  const stats = {
    total: totalInterventions,
    enCours: interventions?.data?.filter((i: InterventionDto) => i.statut === 'EnCours').length || 0,
    terminees: interventions?.data?.filter((i: InterventionDto) => i.statut === 'Terminee').length || 0,
    planifiees: interventions?.data?.filter((i: InterventionDto) => i.statut === 'Planifiee').length || 0,
    reportees: interventions?.data?.filter((i: InterventionDto) => i.statut === 'Reporte').length || 0,
    annulees: interventions?.data?.filter((i: InterventionDto) => i.statut === 'Annulee').length || 0,
    montantTotal: interventions?.data?.reduce((sum, i) => sum + (i.montantTotal || 0), 0) || 0,
    piecesTotal: interventions?.data?.reduce((sum, i) => sum + (i.piecesUtilisees?.length || 0), 0) || 0,
    tauxReussite: totalInterventions > 0 ? Math.round(((interventions?.data?.filter((i: InterventionDto) => i.statut === 'Terminee').length || 0) / totalInterventions) * 100) : 0,
  };

  // Palette de couleurs cohérente pour chaque état
  const statusColors = {
    disponible: {
      bg: 'bg-gradient-to-br from-emerald-400 to-green-500',
      text: 'text-emerald-100',
      accent: 'text-emerald-200',
      icon: 'text-emerald-300',
      badge: 'bg-emerald-100 text-emerald-700 border-emerald-200'
    },
    occupe: {
      bg: 'bg-gradient-to-br from-red-400 to-rose-500',
      text: 'text-red-100',
      accent: 'text-red-200',
      icon: 'text-red-300',
      badge: 'bg-red-100 text-red-700 border-red-200'
    },
    total: {
      bg: 'bg-gradient-to-br from-purple-500 to-indigo-600',
      text: 'text-purple-100',
      accent: 'text-purple-200',
      icon: 'text-purple-300'
    },
    enCours: {
      bg: 'bg-gradient-to-br from-amber-400 to-orange-500',
      text: 'text-amber-100',
      accent: 'text-amber-200',
      icon: 'text-amber-300'
    },
    terminees: {
      bg: 'bg-gradient-to-br from-green-400 to-emerald-500',
      text: 'text-green-100',
      accent: 'text-green-200',
      icon: 'text-green-300'
    },
    planifiees: {
      bg: 'bg-gradient-to-br from-blue-500 to-cyan-600',
      text: 'text-blue-100',
      accent: 'text-blue-200',
      icon: 'text-blue-300'
    },
    reportees: {
      bg: 'bg-gradient-to-br from-orange-400 to-red-500',
      text: 'text-orange-100',
      accent: 'text-orange-200',
      icon: 'text-orange-300'
    },
    annulees: {
      bg: 'bg-gradient-to-br from-red-500 to-red-600',
      text: 'text-red-100',
      accent: 'text-red-200',
      icon: 'text-red-300'
    }
  };

  // Données pour les graphiques avec couleurs cohérentes
  const statusData = [
    { name: 'En Cours', value: stats.enCours, color: '#f59e0b' },
    { name: 'Terminées', value: stats.terminees, color: '#10b981' },
    { name: 'Planifiées', value: stats.planifiees, color: '#06b6d4' },
    { name: 'Reportées', value: stats.reportees, color: '#ea580c' },
    { name: 'Annulées', value: stats.annulees, color: '#dc2626' },
  ].filter(item => item.value > 0);

  // Données d'évolution mensuelle (basées sur les vraies données)
  const getMonthlyData = () => {
    if (!interventions?.data) return [];

    const monthlyStats: { [key: string]: number } = {};
    const now = new Date();

    // Initialiser les 6 derniers mois
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
      monthlyStats[key] = 0;
    }

    // Compter les interventions par mois
    interventions.data.forEach((intervention: InterventionDto) => {
      const date = new Date(intervention.dateIntervention);
      const key = date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
      if (monthlyStats.hasOwnProperty(key)) {
        monthlyStats[key]++;
      }
    });

    return Object.entries(monthlyStats).map(([month, interventions]) => ({
      month,
      interventions
    }));
  };

  const monthlyData = getMonthlyData();

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Chargement...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* En-tête moderne */}
        <div className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 rounded-2xl shadow-xl border border-blue-100 p-8 transform hover:scale-[1.02] transition-all duration-300">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Bonjour, {technicien?.data?.nom} {technicien?.data?.prenom}
              </h1>
              <p className="text-lg text-gray-600 flex items-center gap-2">
                <Icons.Settings className="w-5 h-5 text-blue-500" />
                Spécialité: {technicien?.data?.specialite}
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Statut Actuel</p>
              <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold shadow-lg ${
                technicien?.data?.estDisponible
                  ? statusColors.disponible.badge
                  : statusColors.occupe.badge
              }`}>
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  technicien?.data?.estDisponible ? 'bg-emerald-500' : 'bg-red-500'
                }`}></div>
                {technicien?.data?.estDisponible ? 'Disponible' : 'Occupé'}
              </div>
            </div>
          </div>
        </div>

        {/* Statistiques principales avec design moderne */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className={`${statusColors.total.bg} rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${statusColors.total.text} text-sm font-medium uppercase tracking-wide`}>Total Interventions</p>
                <p className="text-3xl font-bold mt-2">{stats.total}</p>
                <p className={`${statusColors.total.accent} text-sm mt-1`}>Toutes vos interventions</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.Settings className={`w-8 h-8 ${statusColors.total.icon}`} />
              </div>
            </div>
          </div>

          <div className={`${statusColors.enCours.bg} rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${statusColors.enCours.text} text-sm font-medium uppercase tracking-wide`}>En Cours</p>
                <p className="text-3xl font-bold mt-2">{stats.enCours}</p>
                <p className={`${statusColors.enCours.accent} text-sm mt-1`}>Interventions actives</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.Settings className={`w-8 h-8 ${statusColors.enCours.icon}`} />
              </div>
            </div>
          </div>

          <div className={`${statusColors.terminees.bg} rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${statusColors.terminees.text} text-sm font-medium uppercase tracking-wide`}>Terminées</p>
                <p className="text-3xl font-bold mt-2">{stats.terminees}</p>
                <p className={`${statusColors.terminees.accent} text-sm mt-1`}>Interventions finalisées</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.Check className={`w-8 h-8 ${statusColors.terminees.icon}`} />
              </div>
            </div>
          </div>
        </div>

        {/* Statistiques détaillées avec design moderne */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`${statusColors.planifiees.bg} rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${statusColors.planifiees.text} text-sm font-medium uppercase tracking-wide`}>Planifiées</p>
                <p className="text-3xl font-bold mt-2">{stats.planifiees}</p>
                <p className={`${statusColors.planifiees.accent} text-sm mt-1`}>À venir</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.Settings className={`w-8 h-8 ${statusColors.planifiees.icon}`} />
              </div>
            </div>
          </div>

          <div className={`${statusColors.reportees.bg} rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${statusColors.reportees.text} text-sm font-medium uppercase tracking-wide`}>Reportées</p>
                <p className="text-3xl font-bold mt-2">{stats.reportees}</p>
                <p className={`${statusColors.reportees.accent} text-sm mt-1`}>En attente</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.Close className={`w-8 h-8 ${statusColors.reportees.icon}`} />
              </div>
            </div>
          </div>

          <div className={`${statusColors.annulees.bg} rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${statusColors.annulees.text} text-sm font-medium uppercase tracking-wide`}>Annulées</p>
                <p className="text-3xl font-bold mt-2">{stats.annulees}</p>
                <p className={`${statusColors.annulees.accent} text-sm mt-1`}>Non réalisées</p>
              </div>
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <Icons.Close className={`w-8 h-8 ${statusColors.annulees.icon}`} />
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

        {/* Graphiques avec design moderne */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Répartition des statuts */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Icons.Settings className="w-6 h-6" />
                </div>
                Répartition des Interventions
              </h3>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Évolution mensuelle */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-teal-500 to-cyan-600 p-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Icons.Settings className="w-6 h-6" />
                </div>
                Évolution des Interventions (6 derniers mois)
              </h3>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="interventions"
                    stroke="#0891b2"
                    strokeWidth={3}
                    dot={{ fill: '#0891b2', strokeWidth: 3, r: 6 }}
                    activeDot={{ r: 8, stroke: '#0891b2', strokeWidth: 2, fill: '#fff' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TechnicienDashboard;