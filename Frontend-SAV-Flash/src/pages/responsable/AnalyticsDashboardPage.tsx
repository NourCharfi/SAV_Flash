import { useState, useEffect } from 'react';
import { analyticsApi, AnalyticsData, exportApi } from '../../api/newFeatures';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import DataTable from '../../components/common/DataTable';
import { Icons } from '../../components/common/Icon';

const AnalyticsDashboardPage = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateDebut, setDateDebut] = useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 6);
    return d.toISOString().split('T')[0];
  });
  const [dateFin, setDateFin] = useState<string>(new Date().toISOString().split('T')[0]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await analyticsApi.getAnalytics(dateDebut, dateFin);
        setAnalytics(response.data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement des analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [dateDebut, dateFin]);

  const handleExport = async (type: 'interventions' | 'reclamations' | 'factures' | 'rapport') => {
    try {
      setExporting(true);
      let response;
      let filename;
      
      switch (type) {
        case 'interventions':
          response = await exportApi.exportInterventions(dateDebut, dateFin);
          filename = `Interventions_${dateDebut}_${dateFin}.xlsx`;
          break;
        case 'reclamations':
          response = await exportApi.exportReclamations(dateDebut, dateFin);
          filename = `Reclamations_${dateDebut}_${dateFin}.xlsx`;
          break;
        case 'factures':
          response = await exportApi.exportFactures(dateDebut, dateFin);
          filename = `Factures_${dateDebut}_${dateFin}.xlsx`;
          break;
        case 'rapport': {
          const date = new Date(dateFin);
          response = await exportApi.exportRapportMensuel(date.getFullYear(), date.getMonth() + 1);
          filename = `Rapport_Mensuel_${date.getFullYear()}_${date.getMonth() + 1}.xlsx`;
          break;
        }
      }

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('Erreur lors de l\'export');
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (error) return <ErrorMessage message={error} />;
  if (!analytics) return <ErrorMessage message="Aucune donnée disponible" />;

  return (
    <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
      <PageHeader
        title="Dashboard Analytics"
        breadcrumb={[
          { label: 'Responsable', path: '/responsable' },
          { label: 'Analytics' }
        ]}
        subtitle="Vue d'ensemble des performances et statistiques"
        actions={
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-accent-700">Du:</label>
              <input
                type="date"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
                className="w-full rounded-lg border border-accent-200 bg-white py-2 px-4 font-medium outline-none transition-all duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 focus:bg-white hover:border-accent-400 text-accent-800"
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-accent-700">Au:</label>
              <input
                type="date"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
                className="w-full rounded-lg border border-accent-200 bg-white py-2 px-4 font-medium outline-none transition-all duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 focus:bg-white hover:border-accent-400 text-accent-800"
              />
            </div>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent-500/10 via-accent-400/5 to-accent-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardBody className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-accent-100/50 group-hover:bg-accent-200/50 transition-colors duration-300">
                <Icons.Check size="lg" color="accent" />
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-accent-800">
                  {(analytics.interventionStats?.tauxResolution || analytics.tauxResolutionPremierPassage || 0).toFixed(1)}%
                </div>
                <div className="text-sm text-accent-600 font-medium">Taux de Résolution</div>
              </div>
            </div>
            <div className="w-full bg-accent-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-accent-500 to-accent-600 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${analytics.interventionStats?.tauxResolution || analytics.tauxResolutionPremierPassage || 0}%` }}
              ></div>
            </div>
          </CardBody>
        </Card>

        <Card className="group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-green-400/5 to-green-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardBody className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-green-100/50 group-hover:bg-green-200/50 transition-colors duration-300">
                <Icons.Settings size="lg" color="success" />
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-green-800">
                  {(analytics.interventionStats?.tempsMoyenResolution || analytics.delaiMoyenIntervention || 0).toFixed(1)} j
                </div>
                <div className="text-sm text-green-600 font-medium">Délai Moyen</div>
              </div>
            </div>
            <div className="w-full bg-green-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${Math.max(0, 100 - (analytics.interventionStats?.tempsMoyenResolution || analytics.delaiMoyenIntervention || 0) * 10)}%` }}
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
                  {analytics.interventionStats?.totalInterventions || 0}
                </div>
                <div className="text-sm text-blue-600 font-medium">Total Interventions</div>
              </div>
            </div>
            <div className="w-full bg-blue-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${Math.min((analytics.interventionStats?.totalInterventions || 0) / 10, 100)}%` }}
              ></div>
            </div>
          </CardBody>
        </Card>

        <Card className="group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-amber-400/5 to-amber-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardBody className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-amber-100/50 group-hover:bg-amber-200/50 transition-colors duration-300">
                <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-amber-800">
                  {(analytics.interventionStats?.chiffreAffairesTotal || analytics.chiffreAffairesMensuel.reduce((acc, ca) => acc + (ca.montant || ca.montantTTC || 0), 0)).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                </div>
                <div className="text-sm text-amber-600 font-medium">CA Total</div>
              </div>
            </div>
            <div className="w-full bg-amber-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-amber-500 to-amber-600 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: '85%' }}
              ></div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Interventions par Statut */}
        <Card className="group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent-500/5 via-accent-400/3 to-accent-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="relative z-10">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Interventions par Statut</h2>
              <Icons.Settings size="md" color="accent" />
            </div>
          </CardHeader>
          <CardBody className="relative z-10">
            <div className="space-y-4">
              {analytics.interventionsParStatut.map((item) => (
                <div key={item.statut} className="flex items-center">
                  <div className="w-32 text-sm font-medium text-gray-700">{item.statut}</div>
                  <div className="flex-1 mx-4">
                    <div className="h-3 bg-accent-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-accent-500 to-accent-600 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${item.pourcentage}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="w-24 text-right">
                    <span className="font-bold text-accent-800">{item.nombre}</span>
                    <span className="text-accent-600 text-sm ml-1">({item.pourcentage.toFixed(1)}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* CA Mensuel */}
        <Card className="group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-green-400/3 to-green-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="relative z-10">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Chiffre d'Affaires Mensuel</h2>
              <Icons.Check size="md" color="success" />
            </div>
          </CardHeader>
          <CardBody className="relative z-10">
            <div className="space-y-4">
              {analytics.chiffreAffairesMensuel.map((ca) => (
                <div key={`${ca.annee}-${ca.mois}`} className="flex items-center justify-between p-3 rounded-lg bg-gray-50/50 hover:bg-gray-100/50 transition-colors duration-200">
                  <span className="text-gray-700 font-medium">
                    {ca.moisNom || new Date(ca.annee, ca.mois - 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                  </span>
                  <div className="text-right">
                    <div className="font-bold text-green-800">
                      {(ca.montant || ca.montantTTC || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                    </div>
                    <div className="text-xs text-green-600">{ca.nombreInterventions || ca.nombreFactures || 0} interventions</div>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Performance Techniciens */}
      <Card className="group relative overflow-hidden mb-8">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-blue-400/3 to-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Performance des Techniciens</h2>
            <Icons.User size="md" color="primary" />
          </div>
        </CardHeader>
        <CardBody className="relative z-10 p-0">
          <DataTable
            data={(analytics.topTechniciens || analytics.technicienPerformances || []).map((tech) => ({
              technicien: tech.technicienNom,
              interventions: tech.nombreInterventions,
              terminees: tech.interventionsTerminees,
              tauxReussite: `${(tech.tauxReussite || 0).toFixed(1)}%`,
              dureeMoyenne: `${(tech.dureeMoyenne || 0).toFixed(0)} min`,
              note: `★ ${(tech.noteMoyenne || 0).toFixed(1)}`
            }))}
            columns={[
              { key: 'technicien', label: 'Technicien' },
              { key: 'interventions', label: 'Interventions', className: 'text-center' },
              { key: 'terminees', label: 'Terminées', className: 'text-center' },
              {
                key: 'tauxReussite',
                label: 'Taux Réussite',
                className: 'text-center',
                render: (value: unknown) => {
                  const taux = parseFloat(value as string);
                  return (
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      taux >= 80 ? 'bg-green-100 text-green-800' :
                      taux >= 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {value as string}
                    </span>
                  );
                }
              },
              { key: 'dureeMoyenne', label: 'Durée Moy.', className: 'text-center' },
              { key: 'note', label: 'Note', className: 'text-center' }
            ]}
            keyExtractor={(item) => item.technicien}
          />
        </CardBody>
      </Card>

      {/* Articles Problématiques */}
      <Card className="group relative overflow-hidden mb-8">
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 via-red-400/3 to-red-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Articles Problématiques</h2>
            <Icons.Close size="md" color="danger" />
          </div>
        </CardHeader>
        <CardBody className="relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(analytics.topArticlesProblemes || analytics.articlesProblematiques || []).map((article) => (
              <div key={article.articleId} className="group/article p-4 rounded-xl bg-gradient-to-br from-red-50/50 to-red-100/30 border border-red-200/50 hover:shadow-lg hover:border-red-300/50 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-semibold text-gray-900">{article.articleNom}</div>
                  <div className="text-red-600 font-bold">{article.nombreReclamations}</div>
                </div>
                <div className="text-sm text-red-700 mb-3">réclamations</div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Taux de problème</span>
                    <span>{Math.min((article.tauxProbleme || 0.1) * 100, 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 bg-red-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-red-500 to-red-600 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${Math.min((article.tauxProbleme || 0.1) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Export Buttons */}
      <Card className="group relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-500/5 via-accent-400/3 to-accent-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Exporter les Données</h2>
            <Icons.Add size="md" color="accent" />
          </div>
        </CardHeader>
        <CardBody className="relative z-10">
          <div className="flex flex-wrap gap-4">
            <Button
              variant="primary"
              onClick={() => handleExport('interventions')}
              disabled={exporting}
              className="group/btn"
            >
              <Icons.Settings size="sm" color="default" className="mr-2" />
              Interventions (Excel)
            </Button>
            <Button
              variant="success"
              onClick={() => handleExport('reclamations')}
              disabled={exporting}
              className="group/btn"
            >
              <Icons.Settings size="sm" color="default" className="mr-2" />
              Réclamations (Excel)
            </Button>
            <Button
              variant="warning"
              onClick={() => handleExport('factures')}
              disabled={exporting}
              className="group/btn"
            >
              <Icons.Settings size="sm" color="default" className="mr-2" />
              Factures (Excel)
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleExport('rapport')}
              disabled={exporting}
              className="group/btn"
            >
              <Icons.Settings size="sm" color="secondary" className="mr-2" />
              Rapport Mensuel (Excel)
            </Button>
          </div>
          {exporting && (
            <div className="flex items-center mt-4 text-accent-600">
              <Icons.Settings size="sm" color="accent" className="mr-2 animate-spin" />
              <p className="text-sm font-medium">Export en cours...</p>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default AnalyticsDashboardPage;
