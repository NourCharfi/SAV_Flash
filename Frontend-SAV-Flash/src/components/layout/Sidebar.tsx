import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { clientsApi } from '../../api/clients';
import { techniciensApi } from '../../api/techniciens';

// Enhanced Icons with better colors and badges
const DashboardIcon = ({ isActive }: { isActive?: boolean }) => (
  <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-blue-500/20' : 'bg-blue-500/10 group-hover:bg-blue-500/20'}`}>
    <svg className={`w-5 h-5 transition-colors duration-200 ${isActive ? 'text-blue-400' : 'text-blue-500 group-hover:text-blue-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  </div>
);

const ReclamationIcon = ({ isActive }: { isActive?: boolean }) => (
  <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-amber-500/20' : 'bg-amber-500/10 group-hover:bg-amber-500/20'}`}>
    <svg className={`w-5 h-5 transition-colors duration-200 ${isActive ? 'text-amber-400' : 'text-amber-500 group-hover:text-amber-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
  </div>
);

const InterventionIcon = ({ isActive }: { isActive?: boolean }) => (
  <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-emerald-500/20' : 'bg-emerald-500/10 group-hover:bg-emerald-500/20'}`}>
    <svg className={`w-5 h-5 transition-colors duration-200 ${isActive ? 'text-emerald-400' : 'text-emerald-500 group-hover:text-emerald-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  </div>
);

const ClientIcon = ({ isActive }: { isActive?: boolean }) => (
  <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-purple-500/20' : 'bg-purple-500/10 group-hover:bg-purple-500/20'}`}>
    <svg className={`w-5 h-5 transition-colors duration-200 ${isActive ? 'text-purple-400' : 'text-purple-500 group-hover:text-purple-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  </div>
);

const ArticleIcon = ({ isActive }: { isActive?: boolean }) => (
  <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-cyan-500/20' : 'bg-cyan-500/10 group-hover:bg-cyan-500/20'}`}>
    <svg className={`w-5 h-5 transition-colors duration-200 ${isActive ? 'text-cyan-400' : 'text-cyan-500 group-hover:text-cyan-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  </div>
);

const TechnicienIcon = ({ isActive }: { isActive?: boolean }) => (
  <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-indigo-500/20' : 'bg-indigo-500/10 group-hover:bg-indigo-500/20'}`}>
    <svg className={`w-5 h-5 transition-colors duration-200 ${isActive ? 'text-indigo-400' : 'text-indigo-500 group-hover:text-indigo-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  </div>
);

const ProfileIcon = ({ isActive }: { isActive?: boolean }) => (
  <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-rose-500/20' : 'bg-rose-500/10 group-hover:bg-rose-500/20'}`}>
    <svg className={`w-5 h-5 transition-colors duration-200 ${isActive ? 'text-rose-400' : 'text-rose-500 group-hover:text-rose-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  </div>
);

const CalendarIcon = ({ isActive }: { isActive?: boolean }) => (
  <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-teal-500/20' : 'bg-teal-500/10 group-hover:bg-teal-500/20'}`}>
    <svg className={`w-5 h-5 transition-colors duration-200 ${isActive ? 'text-teal-400' : 'text-teal-500 group-hover:text-teal-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  </div>
);

const PaymentIcon = ({ isActive }: { isActive?: boolean }) => (
  <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-green-500/20' : 'bg-green-500/10 group-hover:bg-green-500/20'}`}>
    <svg className={`w-5 h-5 transition-colors duration-200 ${isActive ? 'text-green-400' : 'text-green-500 group-hover:text-green-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  </div>
);

const ChevronDownIcon = () => (
  <svg className="w-4 h-4 text-gray-400 group-hover:text-gray-300 transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

// Badge component for notifications
const Badge = ({ count, color = 'bg-red-500' }: { count: number; color?: string }) => (
  <span className={`absolute -top-1 -right-1 ${color} text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-lg`}>
    {count > 99 ? '99+' : count}
  </span>
);

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

interface MenuItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  children?: { label: string; path: string }[];
}

const Sidebar = ({ sidebarOpen, setSidebarOpen }: SidebarProps) => {
  const location = useLocation();
  const { role } = useAuthStore();
  const [openSubMenu, setOpenSubMenu] = useState<string | null>(null);

  // Récupérer les informations de profil selon le rôle
  const { data: clientProfile } = useQuery({
    queryKey: ['sidebar-client-profile'],
    queryFn: () => clientsApi.getMyProfile(),
    enabled: role === 'Client',
  });

  const { data: technicienProfile } = useQuery({
    queryKey: ['sidebar-technicien-profile'],
    queryFn: () => techniciensApi.getMyProfile(),
    enabled: role === 'Technicien',
  });

  const { data: responsableProfile } = useQuery({
    queryKey: ['sidebar-responsable-profile'],
    queryFn: async () => {
      // Pour les responsables, récupérer les données depuis localStorage
      const storedData = localStorage.getItem('responsable_profile');
      if (storedData) {
        return { data: JSON.parse(storedData) };
      }
      // Valeurs par défaut si rien n'est stocké
      return {
        data: {
          nom: '',
          prenom: '',
        }
      };
    },
    enabled: role === 'Admin' || role === 'ResponsableSAV',
  });

  // Fonction pour obtenir le nom d'affichage selon le rôle
  const getDisplayName = () => {
    if (role === 'Client' && clientProfile?.data) {
      return `${clientProfile.data.prenom} ${clientProfile.data.nom}`;
    }
    if (role === 'Technicien' && technicienProfile?.data) {
      return `${technicienProfile.data.prenom} ${technicienProfile.data.nom}`;
    }
    if ((role === 'Admin' || role === 'ResponsableSAV') && responsableProfile?.data) {
      const { nom, prenom } = responsableProfile.data;
      if (nom && prenom) {
        return `${prenom} ${nom}`;
      }
    }
    // Pour Admin et ResponsableSAV, on garde le rôle car ils n'ont pas de profil détaillé
    return role === 'Admin' ? 'Administrateur' : role === 'ResponsableSAV' ? 'Responsable SAV' : role;
  };

  // Fonction pour obtenir les initiales du nom
  const getInitials = () => {
    if (role === 'Client' && clientProfile?.data) {
      return `${clientProfile.data.prenom.charAt(0)}${clientProfile.data.nom.charAt(0)}`.toUpperCase();
    }
    if (role === 'Technicien' && technicienProfile?.data) {
      return `${technicienProfile.data.prenom.charAt(0)}${technicienProfile.data.nom.charAt(0)}`.toUpperCase();
    }
    if ((role === 'Admin' || role === 'ResponsableSAV') && responsableProfile?.data) {
      const { nom, prenom } = responsableProfile.data;
      if (nom && prenom) {
        return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
      }
    }
    // Pour Admin et ResponsableSAV, on garde les initiales du rôle
    return role === 'Client' ? 'CL' : role === 'Admin' ? 'AD' : role === 'Technicien' ? 'TC' : 'RS';
  };

  const clientMenuItems: MenuItem[] = [
    { label: 'Tableau de bord', path: '/client/dashboard', icon: <DashboardIcon /> },
    { label: 'Mes articles', path: '/client/articles', icon: <ArticleIcon /> },
    { label: 'Mes réclamations', path: '/client/reclamations', icon: <ReclamationIcon /> },
    { label: 'Interventions', path: '/client/RDV_Intervention', icon: <CalendarIcon /> },
    { label: 'Mon profil', path: '/client/profile', icon: <ProfileIcon /> },
  ];

  const responsableMenuItems: MenuItem[] = [
    { label: 'Tableau de bord', path: '/responsable/dashboard', icon: <DashboardIcon /> },
    { 
      label: 'Réclamations', 
      path: '/responsable/reclamations', 
      icon: <ReclamationIcon />,
    },
    { 
      label: 'Interventions', 
      path: '/responsable/interventions', 
      icon: <InterventionIcon />,
    },
    { 
      label: 'Clients', 
      path: '/responsable/clients', 
      icon: <ClientIcon />,
    },
    { 
      label: 'Articles', 
      path: '/responsable/articles-dashboard', 
      icon: <ArticleIcon />,
      children: [
        { label: 'Gestion des articles', path: '/responsable/articles-dashboard' },
        { label: 'Catégories', path: '/responsable/categories' },
      ]
    },
    { 
      label: 'Techniciens', 
      path: '/responsable/techniciens', 
      icon: <TechnicienIcon />,
    },
    { 
      label: 'Rendez-vous', 
      path: '/responsable/RDV_Intervention', 
      icon: <CalendarIcon />,
    },
    { 
      label: 'Factures de paiement', 
      path: '/responsable/payments', 
      icon: <PaymentIcon />,
    },
  ];

  const technicienMenuItems: MenuItem[] = [
    { label: 'Tableau de bord', path: '/technicien/dashboard', icon: <DashboardIcon /> },
    { label: 'Mes interventions', path: '/technicien/interventions', icon: <InterventionIcon /> },
    { label: 'Mon profil', path: '/technicien/profile', icon: <ProfileIcon /> },
  ];

  const menuItems = role === 'Client' ? clientMenuItems : role === 'Admin' ? responsableMenuItems : role === 'Technicien' ? technicienMenuItems : responsableMenuItems;

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  const toggleSubMenu = (label: string) => {
    setOpenSubMenu(openSubMenu === label ? null : label);
  };

  // Get notification counts (mock data for now - can be connected to real APIs later)
  const getNotificationCount = (path: string) => {
    // Example: return different counts based on path
    if (path.includes('reclamations') && role === 'Admin') return 3;
    if (path.includes('interventions') && role === 'Technicien') return 2;
    if (path.includes('payments') && role === 'Admin') return 1;
    return 0;
  };

  return (
    <>
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col overflow-y-hidden bg-gradient-to-b from-slate-900 via-gray-900 to-black shadow-2xl duration-300 ease-linear lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between gap-2 px-6 py-5.5 lg:py-6.5 bg-gradient-to-r from-slate-800/50 to-gray-800/50 backdrop-blur-sm">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <img src="/logo.png" alt="SAV Flash Logo" className="w-12 h-12 object-contain rounded-xl shadow-lg group-hover:scale-105 transition-transform duration-200" />
              <div className="absolute inset-0 rounded-xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors duration-200"></div>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">SAV Flash</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="block lg:hidden text-gray-400 hover:text-white transition-colors duration-200 p-2 rounded-lg hover:bg-gray-800/50"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Sidebar Menu */}
        <div className="flex flex-col overflow-y-auto duration-300 ease-linear scrollbar-hide">
          <nav className="mt-5 px-4 py-4 lg:mt-9 lg:px-6">
            <div>
              <h3 className="mb-4 ml-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">
                Menu
              </h3>

              <ul className="mb-6 flex flex-col gap-1.5">
                {menuItems.map((item) => (
                  <li key={item.label}>
                    {item.children ? (
                      <div>
                        <button
                          onClick={() => toggleSubMenu(item.label)}
                          className={`group relative flex w-full items-center gap-2.5 rounded-xl py-3 px-4 font-medium text-gray-300 duration-300 ease-in-out hover:bg-gray-800/70 hover:shadow-lg hover:scale-[1.02] transition-all ${
                            isActive(item.path) ? 'bg-blue-600/20 text-blue-400 shadow-md border border-blue-500/30' : ''
                          }`}
                        >
                          <div className="relative">
                            {item.label === 'Articles' && <ArticleIcon isActive={isActive(item.path)} />}
                            {item.label === 'Réclamations' && <ReclamationIcon isActive={isActive(item.path)} />}
                            {item.label === 'Interventions' && <InterventionIcon isActive={isActive(item.path)} />}
                            {getNotificationCount(item.path) > 0 && (
                              <Badge count={getNotificationCount(item.path)} color="bg-red-500" />
                            )}
                          </div>
                          {item.label}
                          <span className={`ml-auto transition-transform duration-200 ${openSubMenu === item.label ? 'rotate-180' : ''}`}>
                            <ChevronDownIcon />
                          </span>
                        </button>

                        {/* Submenu */}
                        <div
                          className={`overflow-hidden transition-all duration-200 ease-in-out ${
                            openSubMenu === item.label ? 'max-h-40' : 'max-h-0'
                          }`}
                        >
                          <ul className="mb-2 mt-2 flex flex-col gap-1 pl-6">
                            {item.children.map((child) => (
                              <li key={child.path}>
                                <Link
                                  to={child.path}
                                  className={`group relative flex items-center gap-2.5 rounded-lg py-2 px-4 font-medium duration-300 ease-in-out hover:text-blue-400 hover:bg-gray-800/50 transition-all ${
                                    location.pathname === child.path
                                      ? 'text-blue-400 bg-blue-600/10'
                                      : 'text-gray-400'
                                  }`}
                                >
                                  <span className={`h-2 w-2 rounded-full transition-colors duration-200 ${location.pathname === child.path ? 'bg-blue-400' : 'bg-gray-600'}`}></span>
                                  {child.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <Link
                        to={item.path}
                        className={`group relative flex items-center gap-2.5 rounded-xl py-3 px-4 font-medium text-gray-300 duration-300 ease-in-out hover:bg-gray-800/70 hover:shadow-lg hover:scale-[1.02] transition-all ${
                          isActive(item.path) ? 'bg-blue-600/20 text-blue-400 shadow-md border border-blue-500/30' : ''
                        }`}
                      >
                        <div className="relative">
                          {item.label === 'Tableau de bord' && <DashboardIcon isActive={isActive(item.path)} />}
                          {item.label === 'Mes articles' && <ArticleIcon isActive={isActive(item.path)} />}
                          {item.label === 'Mes réclamations' && <ReclamationIcon isActive={isActive(item.path)} />}
                          {item.label === 'Réclamations' && <ReclamationIcon isActive={isActive(item.path)} />}
                          {item.label === 'Interventions' && <InterventionIcon isActive={isActive(item.path)} />}
                          {item.label === 'Mon profil' && <ProfileIcon isActive={isActive(item.path)} />}
                          {item.label === 'Rendez-vous' && <CalendarIcon isActive={isActive(item.path)} />}
                          {item.label === 'Factures de paiement' && <PaymentIcon isActive={isActive(item.path)} />}
                          {item.label === 'Clients' && <ClientIcon isActive={isActive(item.path)} />}
                          {item.label === 'Techniciens' && <TechnicienIcon isActive={isActive(item.path)} />}
                          {item.label === 'Mes interventions' && <InterventionIcon isActive={isActive(item.path)} />}
                          {getNotificationCount(item.path) > 0 && (
                            <Badge count={getNotificationCount(item.path)} />
                          )}
                        </div>
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="mt-auto border-t border-gray-700/50 px-6 py-4 bg-gradient-to-t from-gray-800/30 to-transparent backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg">
              <span className="text-sm font-bold text-white">
                {getInitials()}
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {getDisplayName()}
              </p>
              <p className="text-xs text-gray-400">Connecté</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
