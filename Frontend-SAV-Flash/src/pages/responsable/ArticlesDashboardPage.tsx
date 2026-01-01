import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/common/Card';

const ArticlesDashboardPage = () => {
  const quickAccessItems = [
    {
      title: 'Liste des articles',
      description: 'Consultez et gérez le catalogue des articles disponibles',
      path: '/responsable/articles',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      title: 'Articles vendues',
      description: 'Visualisez les articles achetés par les clients et leur statut',
      path: '/responsable/articles-vendues',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: 'Gestion du stock',
      description: 'Gérez les niveaux de stock et les inventaires',
      path: '/responsable/stock',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des Articles"
        subtitle="Accès rapide aux différentes fonctionnalités de gestion des articles"
        breadcrumb={[
          { label: 'Dashboard', path: '/responsable/dashboard' },
          { label: 'Articles' },
        ]}
        icon={
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {quickAccessItems.map((item, index) => (
          <Link key={index} to={item.path}>
            <Card className={`group relative overflow-hidden shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border-0 h-full transform hover:-translate-y-1 ${
              index === 0 ? 'bg-gradient-to-br from-blue-50 to-indigo-100 hover:from-blue-100 hover:to-indigo-200' :
              index === 1 ? 'bg-gradient-to-br from-green-50 to-emerald-100 hover:from-green-100 hover:to-emerald-200' :
              'bg-gradient-to-br from-purple-50 to-violet-100 hover:from-purple-100 hover:to-violet-200'
            }`}>
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                index === 0 ? 'bg-gradient-to-br from-blue-500/10 to-indigo-600/10' :
                index === 1 ? 'bg-gradient-to-br from-green-500/10 to-emerald-600/10' :
                'bg-gradient-to-br from-purple-500/10 to-violet-600/10'
              }`} />
              <CardBody className="relative p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className={`flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 ${
                    index === 0 ? 'bg-gradient-to-br from-blue-500 to-blue-600 group-hover:from-blue-600 group-hover:to-blue-700' :
                    index === 1 ? 'bg-gradient-to-br from-green-500 to-green-600 group-hover:from-green-600 group-hover:to-green-700' :
                    'bg-gradient-to-br from-purple-500 to-purple-600 group-hover:from-purple-600 group-hover:to-purple-700'
                  }`}>
                    <div className="text-white">
                      {item.icon}
                    </div>
                  </div>
                  <div className={`p-3 rounded-full shadow-md hover:scale-110 transition-all duration-300 ${
                    index === 0 ? 'bg-blue-500/20 text-blue-600 hover:bg-blue-500/30' :
                    index === 1 ? 'bg-green-500/20 text-green-600 hover:bg-green-500/30' :
                    'bg-purple-500/20 text-purple-600 hover:bg-purple-500/30'
                  }`}>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
                <div className="space-y-3">
                  <h3 className={`text-xl font-bold leading-tight transition-colors duration-300 ${
                    index === 0 ? 'text-gray-900 group-hover:text-blue-700' :
                    index === 1 ? 'text-gray-900 group-hover:text-green-700' :
                    'text-gray-900 group-hover:text-purple-700'
                  }`}>
                    {item.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-gray-200/50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Accès rapide
                    </span>
                    <div className={`w-2 h-2 rounded-full ${
                      index === 0 ? 'bg-blue-500' :
                      index === 1 ? 'bg-green-500' :
                      'bg-purple-500'
                    }`}></div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ArticlesDashboardPage;