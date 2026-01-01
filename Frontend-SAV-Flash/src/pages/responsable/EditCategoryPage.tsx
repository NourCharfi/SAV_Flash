import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { articlesApi } from '../../api/articles';
import { UpdateCategoryDto } from '../../types';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';

const EditCategoryPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const categoryId = parseInt(id || '0');
  const queryClient = useQueryClient();

  const { data: category } = useQuery({
    queryKey: ['category', categoryId],
    queryFn: () => articlesApi.getCategoryById(categoryId),
    enabled: !!categoryId,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateCategoryDto) => articlesApi.updateCategory(categoryId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['category', categoryId] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Catégorie mise à jour avec succès');
      navigate('/responsable/categories');
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdateCategoryDto>();

  useEffect(() => {
    if (category?.data) {
      reset({
        name: category.data.name,
        description: category.data.description,
      });
    }
  }, [category?.data, reset]);

  const onSubmit = async (data: UpdateCategoryDto) => {
    try {
      await updateMutation.mutateAsync(data);
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  if (!category?.data) {
    return (
      <>
        <PageHeader
          title="Modifier la catégorie"
          subtitle="Chargement..."
          breadcrumb={[
            { label: 'Dashboard', path: '/responsable' },
            { label: 'Catégories', path: '/responsable/categories' },
            { label: 'Modifier' }
          ]}
        />
        <Card>
          <CardBody>
            <div className="bg-danger/10 border border-danger/20 text-danger px-4 py-3 rounded-lg">
              Catégorie non trouvée
            </div>
          </CardBody>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Modifier la catégorie"
        subtitle={`Modification de ${category.data.name}`}
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable' },
          { label: 'Catégories', path: '/responsable/categories' },
          { label: category.data.name, path: `/responsable/categories/${categoryId}` },
          { label: 'Modifier' }
        ]}
      />

      <Card>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="form-label">
                  Nom *
                </label>
                <input
                  {...register('name', { required: 'Nom requis' })}
                  type="text"
                  className="w-full rounded-lg border border-stroke bg-transparent py-3 px-5 font-medium outline-none transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:bg-white hover:border-primary-300 text-black"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-danger">{errors.name.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <textarea
                  {...register('description')}
                  rows={4}
                  className="w-full rounded-lg border border-stroke bg-transparent py-3 px-5 font-medium outline-none transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:bg-white hover:border-primary-300 text-black"
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-danger">{errors.description.message}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/responsable/categories')}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? 'Mise à jour...' : 'Mettre à jour la catégorie'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </>
  );
};

export default EditCategoryPage;