import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { clientsApi } from '../../api/clients';
import { techniciensApi } from '../../api/techniciens';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Header = ({ sidebarOpen, setSidebarOpen }: HeaderProps) => {
  const navigate = useNavigate();
  const { logout, role, isAuthenticated } = useAuthStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Récupérer les informations de profil selon le rôle
  const { data: clientProfile } = useQuery({
    queryKey: ['header-client-profile'],
    queryFn: () => clientsApi.getMyProfile(),
    enabled: isAuthenticated && role === 'Client',
  });

  const { data: technicienProfile } = useQuery({
    queryKey: ['header-technicien-profile'],
    queryFn: () => techniciensApi.getMyProfile(),
    enabled: isAuthenticated && role === 'Technicien',
  });

  const { data: responsableProfile } = useQuery({
    queryKey: ['header-responsable-profile'],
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
    enabled: isAuthenticated && (role === 'Admin' || role === 'ResponsableSAV'),
  });

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex w-full bg-gradient-to-r from-white via-gray-50 to-white border-b border-stroke/50 shadow-lg backdrop-blur-sm">
      <div className="flex flex-grow items-center justify-between px-4 py-4 shadow-2 md:px-6 2xl:px-11">
        <div className="flex items-center gap-2 sm:gap-4 lg:hidden">
          {/* Hamburger Toggle Button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="z-50 block rounded-xl border border-stroke/50 bg-white/80 backdrop-blur-sm p-2 shadow-lg hover:shadow-xl transition-all duration-200 lg:hidden"
          >
            <span className="relative block h-5.5 w-5.5 cursor-pointer">
              <span className="du-block absolute right-0 h-full w-full">
                <span
                  className={`relative left-0 top-0 my-1 block h-0.5 w-0 rounded-sm bg-black delay-[0] duration-200 ease-in-out ${
                    !sidebarOpen && '!w-full delay-300'
                  }`}
                ></span>
                <span
                  className={`relative left-0 top-0 my-1 block h-0.5 w-0 rounded-sm bg-black delay-150 duration-200 ease-in-out ${
                    !sidebarOpen && '!w-full delay-400'
                  }`}
                ></span>
                <span
                  className={`relative left-0 top-0 my-1 block h-0.5 w-0 rounded-sm bg-black delay-200 duration-200 ease-in-out ${
                    !sidebarOpen && '!w-full delay-500'
                  }`}
                ></span>
              </span>
              <span className="absolute right-0 h-full w-full rotate-45">
                <span
                  className={`absolute left-2.5 top-0 block h-full w-0.5 rounded-sm bg-black delay-300 duration-200 ease-in-out ${
                    !sidebarOpen && '!h-0 !delay-[0]'
                  }`}
                ></span>
                <span
                  className={`delay-400 absolute left-0 top-2.5 block h-0.5 w-full rounded-sm bg-black duration-200 ease-in-out ${
                    !sidebarOpen && '!h-0 !delay-200'
                  }`}
                ></span>
              </span>
            </span>
          </button>
        </div>

        <div className="hidden sm:block">
          <div className="relative">
        
         
          </div>
        </div>

        <div className="flex items-center gap-3 2xsm:gap-7">
      

          {/* User Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-4"
            >
              <span className="hidden text-right lg:block">
                <span className="block text-sm font-medium text-black">
                  {getDisplayName()}
                </span>
                <span className="block text-xs text-bodydark2">
                  {role === 'Admin' ? 'Admin' : role === 'Technicien' ? 'Technicien' : role}
                </span>
              </span>

              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sidebar-accent to-sidebar-text shadow-lg hover:shadow-xl transition-all duration-200">
                <span className="text-sm font-bold text-white">
                  {getInitials()}
                </span>
              </span>

              <svg
                className={`hidden fill-current sm:block transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
                width="12"
                height="8"
                viewBox="0 0 12 8"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M0.410765 0.910734C0.736202 0.585297 1.26384 0.585297 1.58928 0.910734L6.00002 5.32148L10.4108 0.910734C10.7362 0.585297 11.2638 0.585297 11.5893 0.910734C11.9147 1.23617 11.9147 1.76381 11.5893 2.08924L6.58928 7.08924C6.26384 7.41468 5.7362 7.41468 5.41077 7.08924L0.410765 2.08924C0.0853277 1.76381 0.0853277 1.23617 0.410765 0.910734Z"
                  fill="currentColor"
                />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-4 flex w-72 flex-col rounded-2xl border border-stroke/50 bg-white/95 backdrop-blur-lg shadow-2xl animate-fade-in">
                <div className="flex items-center gap-4 px-6 py-5 border-b border-stroke/30 bg-gradient-to-r from-sidebar-accent/5 to-transparent">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sidebar-accent to-sidebar-text shadow-lg">
                    <span className="text-lg font-bold text-white">
                      {getInitials()}
                    </span>
                  </div>
                  <div>
                    <span className="block text-base font-bold text-black">
                      {getDisplayName()}
                    </span>
                    <span className="block text-sm text-sidebar-text/70">
                      Compte actif
                    </span>
                  </div>
                </div>

                <ul className="flex flex-col gap-1 px-3 py-3">
                  {(role === 'Client' || role === 'Technicien' || role === 'Admin' || role === 'ResponsableSAV') && (
                    <li>
                      <button
                        onClick={() => {
                          const profilePath = role === 'Client' ? '/client/profile' : 
                                            role === 'Technicien' ? '/technicien/profile' : 
                                            '/responsable/profile';
                          navigate(profilePath);
                          setDropdownOpen(false);
                        }}
                        className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium text-sidebar-text hover:bg-sidebar-accent/10 hover:text-sidebar-accent transition-all duration-200"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Mon Profil
                      </button>
                    </li>
                  )}
                  <li>
                    <button
                      onClick={() => {
                        navigate('/change-password');
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium text-sidebar-text hover:bg-sidebar-accent/10 hover:text-sidebar-accent transition-all duration-200"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                      </svg>
                      Changer le mot de passe
                    </button>
                  </li>
                  
                </ul>

                <div className="border-t border-stroke px-3 py-3">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium text-danger hover:bg-red-50 hover:text-red-600 transition-all duration-200"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Déconnexion
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
