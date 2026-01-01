import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { interventionsApi } from '../../api/interventions';
import { techniciensApi } from '../../api/techniciens';
import { reclamationsApi } from '../../api/reclamations';
import { CreateInterventionDto } from '../../types';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';

const CreateInterventionPage = () => {
  const navigate = useNavigate();
  const { reclamationId } = useParams<{ reclamationId?: string }>();
  const queryClient = useQueryClient();

  const { data: techniciens } = useQuery({
    queryKey: ['techniciens', 'disponibles'],
    queryFn: () => techniciensApi.getTechniciensDisponibles(),
  });

  const { data: reclamations } = useQuery({
    queryKey: ['reclamations', 'all'],
    queryFn: () => reclamationsApi.getAllReclamations(1, 100),
    enabled: !reclamationId,
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateInterventionDto) => interventionsApi.createIntervention(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['interventions'] });
      toast.success('Intervention créée avec succès');
      navigate(`/responsable/interventions/${response.data?.id}`);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateInterventionDto>({
    defaultValues: {
      reclamationId: reclamationId ? parseInt(reclamationId) : undefined,
    },
  });

  const onSubmit = async (data: CreateInterventionDto) => {
    try {
      await createMutation.mutateAsync(data);
    } catch (error) {
      console.error('Error creating intervention:', error);
    }
  };

  return (
    <>
      <PageHeader
        title="Créer une intervention"
        subtitle="Planifier une nouvelle intervention pour une réclamation"
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Interventions', path: '/responsable/interventions' },
          { label: 'Créer' }
        ]}
        icon={
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-200">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
        }
      />

      <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <CardBody className="relative p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Informations de base */}
            <div className="group/field p-6 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Informations de base</h3>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="reclamationId" className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
                    <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    Réclamation ID *
                  </label>
                  {reclamationId ? (
                    <>
                      <input
                        type="hidden"
                        {...register('reclamationId', { valueAsNumber: true })}
                      />
                      <div className="relative">
                        <input
                          type="number"
                          value={reclamationId}
                          disabled
                          className="w-full rounded-xl border-2 border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100 text-gray-600 py-4 px-5 font-semibold outline-none cursor-not-allowed shadow-sm"
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="relative">
                      <select
                        {...register('reclamationId', {
                          required: 'Réclamation requise',
                          valueAsNumber: true,
                        })}
                        className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 px-5 font-medium outline-none transition-all duration-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 hover:border-blue-300 shadow-sm hover:shadow-md text-gray-900"
                      >
                        <option value="">Sélectionner une réclamation</option>
                        {reclamations?.data?.items?.map((rec) => (
                          <option key={rec.id} value={rec.id}>
                            Réclamation #{rec.id} - {rec.clientPrenom} {rec.clientNom} - {rec.articleNom}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  )}
                  {errors.reclamationId && (
                    <p className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {errors.reclamationId.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="technicienId" className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Technicien *
                  </label>
                  <div className="relative">
                    <select
                      {...register('technicienId', { required: 'Technicien requis', valueAsNumber: true })}
                      className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 px-5 font-medium outline-none transition-all duration-300 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 hover:border-green-300 shadow-sm hover:shadow-md text-gray-900"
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
                  {errors.technicienId && (
                    <p className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {errors.technicienId.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Détails de l'intervention */}
            <div className="group/field p-6 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Détails de l'intervention</h3>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="dateIntervention"
                    className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3"
                  >
                    <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Date d'intervention *
                  </label>
                  <div className="relative">
                    <input
                      {...register('dateIntervention', { required: 'Date requise' })}
                      type="datetime-local"
                      className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 px-5 font-medium outline-none transition-all duration-300 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 hover:border-purple-300 shadow-sm hover:shadow-md text-gray-900"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                  {errors.dateIntervention && (
                    <p className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {errors.dateIntervention.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="montantMainOeuvre"
                    className="flex items-center gap-2 text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3"
                  >
                    <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                    Main d'œuvre ($)
                  </label>
                  <div className="relative">
                    <input
                      {...register('montantMainOeuvre', {
                        min: { value: 0, message: 'Le montant doit être positif' },
                        valueAsNumber: true,
                      })}
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 px-5 font-medium outline-none transition-all duration-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20 hover:border-orange-300 shadow-sm hover:shadow-md text-gray-900"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <span className="text-sm font-semibold text-gray-500">$</span>
                    </div>
                  </div>
                  {errors.montantMainOeuvre && (
                    <p className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {errors.montantMainOeuvre.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Commentaire */}
            <div className="group/field p-6 rounded-2xl bg-gradient-to-r from-gray-50 to-slate-50 border border-gray-200 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-500 to-slate-500 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Commentaire (optionnel)</h3>
              </div>
              <div>
                <textarea
                  {...register('commentaire')}
                  rows={4}
                  placeholder="Ajouter un commentaire sur cette intervention..."
                  className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 px-5 font-medium outline-none transition-all duration-300 focus:border-gray-400 focus:ring-2 focus:ring-gray-400/20 hover:border-gray-300 shadow-sm hover:shadow-md text-gray-900 resize-vertical"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
              <Button
                type="button"
                onClick={() => navigate('/responsable/interventions')}
                className="px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-semibold rounded-xl shadow-md shadow-gray-200 hover:shadow-gray-300 transition-all duration-300 transform hover:scale-105"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Annuler
                </div>
              </Button>
              <Button
                type="submit"
                loading={createMutation.isPending}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all duration-300 transform hover:scale-105"
              >
                <div className="flex items-center gap-2">
                  {createMutation.isPending ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Création...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Créer l'intervention
                    </>
                  )}
                </div>
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </>
  );
};

export default CreateInterventionPage;

