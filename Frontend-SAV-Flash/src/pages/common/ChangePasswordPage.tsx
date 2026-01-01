import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import ChangePasswordForm from '../../components/common/ChangePasswordForm';
import PageHeader from '../../components/common/PageHeader';
import { Icons } from '../../components/common/Icon';

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const { role } = useAuthStore();

  const handleSuccess = () => {
    // Rediriger vers le dashboard approprié selon le rôle
    switch (role) {
      case 'Client':
        navigate('/client/dashboard');
        break;
      case 'Technicien':
        navigate('/technicien/dashboard');
        break;
      case 'Admin':
      case 'ResponsableSAV':
        navigate('/responsable/dashboard');
        break;
      default:
        navigate('/');
    }
  };

  const handleCancel = () => {
    // Retour au dashboard approprié
    switch (role) {
      case 'Client':
        navigate('/client/dashboard');
        break;
      case 'Technicien':
        navigate('/technicien/dashboard');
        break;
      case 'Admin':
      case 'ResponsableSAV':
        navigate('/responsable/dashboard');
        break;
      default:
        navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header modernisé */}
        <PageHeader
          title="Changer le mot de passe"
          subtitle="Modifiez votre mot de passe pour sécuriser votre compte"
          breadcrumb={[
            { label: 'Dashboard', path: '/responsable/dashboard' },
            { label: 'Mot de passe' },
          ]}
          icon={
            <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg">
              <Icons.Lock className="w-8 h-8 text-white" />
            </div>
          }
        />

        {/* Contenu principal */}
        <div className="max-w-xl mx-auto">
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border-0 p-10">
            <div className="text-center mb-8">
              <div className="p-4 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <Icons.Lock className="w-10 h-10 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Sécurisez votre compte</h2>
              <p className="text-gray-600">Choisissez un mot de passe fort et unique</p>
            </div>

            <ChangePasswordForm
              onSuccess={handleSuccess}
              onCancel={handleCancel}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordPage;