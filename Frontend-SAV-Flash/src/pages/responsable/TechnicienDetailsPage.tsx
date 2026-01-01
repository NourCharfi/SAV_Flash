import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { techniciensApi } from '../../api/techniciens';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { toast } from 'react-toastify';

const TechnicienDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const technicienId = parseInt(id || '0');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => techniciensApi.deleteTechnicien(technicienId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['techniciens'] });
      toast.success('Technicien supprimé avec succès');
      navigate('/responsable/techniciens');
    },
  });

  const toggleDisponibiliteMutation = useMutation({
    mutationFn: (estDisponible: boolean) =>
      techniciensApi.updateDisponibilite(technicienId, { estDisponible }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technicien', technicienId] });
      toast.success('Disponibilité mise à jour');
    },
  });

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce technicien ?')) {
      try {
        await deleteMutation.mutateAsync();
      } catch (error) {
        console.error('Error deleting technicien:', error);
      }
    }
  };

  const { data: technicien } = useQuery({
    queryKey: ['technicien', technicienId],
    queryFn: () => techniciensApi.getTechnicienById(technicienId),
    enabled: !!technicienId,
  });

   

  if (!technicien?.data) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-danger px-4 py-3 rounded-lg">
          Technicien non trouvé
        </div>
      </div>
    );
  }

  const tech = technicien.data;

  const handleToggleDisponibilite = async () => {
    try {
      await toggleDisponibiliteMutation.mutateAsync(!tech.estDisponible);
    } catch (error) {
      console.error('Error toggling disponibilite:', error);
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title={tech.nomComplet}
        subtitle={
          <div className="flex items-center gap-4 mt-2">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm font-semibold rounded-full shadow-sm ${
                tech.estDisponible
                  ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200'
                  : 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                tech.estDisponible ? 'bg-green-500' : 'bg-red-500'
              }`}></span>
              {tech.estDisponible ? 'Disponible' : 'Indisponible'}
            </span>
            <Button
              onClick={handleToggleDisponibilite}
              disabled={toggleDisponibiliteMutation.isPending}
              className={`px-4 py-2 rounded-full font-semibold text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                tech.estDisponible
                  ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white hover:from-red-600 hover:to-pink-700 border-2 border-red-400'
                  : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 border-2 border-green-400'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  {tech.estDisponible ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  )}
                </svg>
                <span>
                  {tech.estDisponible ? 'Rendre indisponible' : 'Rendre disponible'}
                </span>
              </div>
            </Button>
          </div>
        }
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Techniciens', path: '/responsable/techniciens' },
          { label: tech.nomComplet },
        ]}
        actions={
          <div className="flex gap-4">
            <Button
              variant="primary"
              onClick={() => navigate(`/responsable/techniciens/${technicienId}/edit`)}
              className="px-6 py-2.5 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 border-2 border-blue-400"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Modifier
              </div>
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              loading={deleteMutation.isPending}
              className="px-6 py-2.5 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 border-2 border-red-400"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Supprimer
              </div>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 shadow-lg">
          <CardHeader title="Informations" />
          <CardBody>
            <dl className="space-y-5">
              <div className="flex items-center gap-4 p-3 bg-white rounded-lg shadow-sm border border-blue-100">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <dt className="text-sm font-semibold text-gray-600">Email</dt>
                  <dd className="mt-1 text-sm font-medium text-black">{tech.email}</dd>
                </div>
              </div>
              <div className="flex items-center gap-4 p-3 bg-white rounded-lg shadow-sm border border-blue-100">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <dt className="text-sm font-semibold text-gray-600">Téléphone</dt>
                  <dd className="mt-1 text-sm font-medium text-black">{tech.telephone}</dd>
                </div>
              </div>
              <div className="flex items-center gap-4 p-3 bg-white rounded-lg shadow-sm border border-blue-100">
                <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <dt className="text-sm font-semibold text-gray-600">Spécialité</dt>
                  <dd className="mt-1 text-sm font-medium text-black">{tech.specialite}</dd>
                </div>
              </div>
              <div className="flex items-center gap-4 p-3 bg-white rounded-lg shadow-sm border border-blue-100">
                <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <dt className="text-sm font-semibold text-gray-600">Date d'embauche</dt>
                  <dd className="mt-1 text-sm font-medium text-black">{formatDate(tech.dateEmbauche)}</dd>
                </div>
              </div>
            </dl>
          </CardBody>
        </Card>

        {tech.stats && (
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-lg">
            <CardHeader title="Statistiques" />
            <CardBody>
              <dl className="space-y-5">
                <div className="flex items-center gap-4 p-3 bg-white rounded-lg shadow-sm border border-green-100">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <dt className="text-sm font-semibold text-gray-600">Interventions totales</dt>
                    <dd className="mt-1 text-lg font-bold text-blue-600">{tech.stats.nombreInterventionsTotal}</dd>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 bg-white rounded-lg shadow-sm border border-green-100">
                  <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <dt className="text-sm font-semibold text-gray-600">Interventions terminées</dt>
                    <dd className="mt-1 text-lg font-bold text-green-600">{tech.stats.nombreInterventionsTerminees}</dd>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 bg-white rounded-lg shadow-sm border border-green-100">
                  <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <dt className="text-sm font-semibold text-gray-600">Taux de réussite</dt>
                    <dd className="mt-1 text-lg font-bold text-yellow-600">{tech.stats.tauxReussite.toFixed(1)}%</dd>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 bg-white rounded-lg shadow-sm border border-green-100">
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <dt className="text-sm font-semibold text-gray-600">Chiffre d'affaires total</dt>
                    <dd className="mt-1 text-lg font-bold text-purple-600">{tech.stats.chiffreAffaireTotal.toFixed(2)} $</dd>
                  </div>
                </div>
              </dl>
            </CardBody>
          </Card>
        )}

        {tech.interventions && tech.interventions.length > 0 && (
          <Card className="lg:col-span-2">
            <CardHeader title="Interventions" />
            <CardBody>
              <div className="space-y-4">
                {tech.interventions.map((intervention) => (
                  <div key={intervention.id} className="border border-stroke rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <Link
                        to={`/responsable/interventions/${intervention.id}`}
                        className="text-primary-600 hover:text-primary-800 font-medium"
                      >
                        Intervention #{intervention.id}
                      </Link>
                      <StatusBadge status={intervention.statut} />
                    </div>
                    <p className="text-sm text-bodydark2">
                      Date: {formatDate(intervention.dateIntervention)}
                    </p>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TechnicienDetailsPage;

