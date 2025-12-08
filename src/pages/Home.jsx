import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSpotify } from '../hooks/useSpotify';
import MainLayout from '../components/layout/MainLayout';
import { Music, LogIn, Library, Clock, Heart, MessageCircle, Map } from 'lucide-react';

/**
 * Componente Home - Página Principal / Dashboard de la aplicación
 */
const Home = () => {
  const navigate = useNavigate();
  const { isLinked, handleConnectSpotify } = useSpotify();

  // ========== CONFIGURACIÓN DE FILTROS DE NAVEGACIÓN ==========
  const navFilters = [
    { label: 'Todo', path: '/', isActive: true },
    { label: 'Música', path: '/music', isActive: false },
    { label: 'Foro', path: '/forum', isActive: false },
  ];

  const handleFilterNavigation = (path) => {
    navigate(path);
  };

  // ========== PANTALLA DE CONEXIÓN (Spotify no vinculado) ==========
  if (!isLinked) {
    return (
      <MainLayout showSearch={false}>
        <div className="h-full flex flex-col items-center justify-center text-center p-8">
          <div className="w-24 h-24 bg-[#1db954] rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(29,185,84,0.4)] animate-pulse-slow">
            <Music size={48} className="text-black" aria-hidden="true" />
          </div>

          <h2 className="text-3xl font-bold text-white mb-4">
            Conecta tu cuenta de Spotify
          </h2>

          <p className="text-gray-400 mb-8 max-w-md">
            Para empezar a ver tu música aquí, necesitamos conectar con tu cuenta.
          </p>

          <button
            onClick={handleConnectSpotify}
            className="bg-[#1db954] text-black px-8 py-4 rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center gap-3 group"
            aria-label="Conectar cuenta de Spotify"
          >
            <LogIn size={24} aria-hidden="true" />
            Conectar con Spotify
          </button>
        </div>
      </MainLayout>
    );
  }

  // ========== CONFIGURACIÓN DE ACCESOS RÁPIDOS ==========
  const shortcuts = [
    {
      icon: Library,
      label: 'Tu Biblioteca',
      path: '/library',
      gradient: 'from-purple-600 to-blue-600',
    },
    {
      icon: Clock,
      label: 'Recientes',
      path: '/recent',
      gradient: 'from-green-600 to-teal-600',
    },
    {
      icon: MessageCircle,
      label: 'Foro Comunidad',
      path: '/forum',
      gradient: 'from-orange-500 to-red-500',
    },
    {
      icon: Map,
      label: 'Mapa interactivo',
      path: '/map', // ← aquí va al mapa
      gradient: 'from-pink-500 to-rose-600',
    },
  ];

  return (
    <MainLayout showSearch={true}>
      <div className="flex flex-col gap-6 pt-4 px-6 md:px-8">
        {/* --- 1. BARRA DE NAVEGACIÓN SUPERIOR (FILTROS TIPO PILLS) --- */}
        <div
          className="flex items-center gap-3 py-2"
          role="tablist"
          aria-label="Filtros de navegación principal"
        >
          {navFilters.map((filter) => (
            <button
              key={filter.label}
              onClick={() => handleFilterNavigation(filter.path)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                filter.isActive
                  ? 'bg-white text-black'
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
              role="tab"
              aria-selected={filter.isActive}
              aria-controls={`panel-${filter.label.toLowerCase()}`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* --- 2. GRID DE ACCESOS RÁPIDOS AL DASHBOARD --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {shortcuts.map((item) => (
            <div
              key={item.label}
              onClick={() => navigate(item.path)}
              className="group relative flex items-center bg-white/5 hover:bg-white/20 rounded-md overflow-hidden cursor-pointer transition-all duration-300 h-20 pr-4 shadow-md hover:shadow-lg"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  navigate(item.path);
                  e.preventDefault();
                }
              }}
              aria-label={`Ir a ${item.label}`}
            >
              <div
                className={`h-full w-20 bg-gradient-to-br ${item.gradient} flex items-center justify-center group-hover:scale-105 transition-transform duration-300`}
                aria-hidden="true"
              >
                <item.icon size={28} className="text-white drop-shadow-md" />
              </div>

              <span className="ml-4 font-bold text-white text-sm truncate flex-1">
                {item.label}
              </span>

              <div
                className="opacity-0 group-hover:opacity-100 transition-all duration-300 absolute right-3"
                aria-hidden="true"
              >
                <div className="rounded-full bg-green-500 p-2.5 flex items-center justify-center w-10 h-10 shadow-lg">
                  <Music size={18} className="text-black ml-0.5" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* --- 3. SECCIONES DE CONTENIDO PERSONALIZADO (PLACEHOLDER) --- */}
        <div className="mt-6">
          <h2 className="text-2xl font-bold text-white mb-4">
            Hecho para ti
          </h2>
          <div className="text-gray-400 text-sm">
            Explora tu contenido personalizado...
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Home;
