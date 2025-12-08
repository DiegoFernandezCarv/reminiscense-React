import { useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import PlaylistCard from '../components/music/PlaylistCard';
import ArtistCard from '../components/music/ArtistCard';
import Loader from '../components/common/Loader';
import { ListMusic, Mic2, Plus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLibraryData } from '../hooks/useLibraryData';
import { useNavigate } from 'react-router-dom';

/**
 * Página de Biblioteca - Gestión centralizada de playlists y artistas del usuario
 * 
 * Características principales:
 * - Vista dual: Playlists y Artistas en tabs separados
 * - Sincronización manual con Spotify
 * - Creación de nuevas playlists (funcionalidad placeholder)
 * - Navegación a detalles de playlists y artistas
 * - Manejo de estado de carga y errores
 * - Diseño responsive con grid adaptable
 * 
 * @component
 * @returns {JSX.Element} Página de biblioteca completa
 * 
 * @example
 * // Navegación a la página
 * navigate('/library');
 * 
 * @routing
 * - Path: `/library`
 * 
 * @features
 * - Tabs de navegación entre playlists y artistas
 * - Botón de sincronización manual con Spotify
 * - Grid visual de playlists y artistas con cards
 * - Estado de "vacío" cuando no hay contenido
 * - Integración con hook useLibraryData para gestión de datos
 * - Acceso rápido a creación de playlists
 * 
 * @data-flow
 * 1. useLibraryData: Obtiene playlists y artistas del usuario
 * 2. Tabs: Filtran la vista entre los dos tipos de contenido
 * 3. Cards: Muestran cada elemento con navegación a detalles
 * 4. Sync: Botón para forzar sincronización con Spotify
 */
const Library = () => {
  // ========== ESTADOS LOCALES ==========
  
  /**
   * Estado para controlar la pestaña activa
   * Valores posibles: 'playlists' | 'artists'
   */
  const [activeTab, setActiveTab] = useState('playlists');
  const navigate = useNavigate();
  
  // ========== HOOK DE DATOS ==========
  
  /**
   * Hook personalizado para gestión de datos de la biblioteca
   * @property {Array} playlists - Lista de playlists del usuario
   * @property {Array} artists - Lista de artistas seguidos
   * @property {boolean} isLoading - Estado de carga general
   * @property {Object} syncMutation - Mutación para sincronización
   * @property {Function} syncMutation.mutate - Función para ejecutar sincronización
   * @property {boolean} syncMutation.isPending - Estado de carga de la sincronización
   */
  const { 
    playlists, 
    artists, 
    isLoading, 
    syncMutation 
  } = useLibraryData();

  // ========== MANEJADORES DE EVENTOS ==========

  /**
   * Navega a la página de detalles de una playlist
   * @param {string} id - ID de la playlist
   */
  const handlePlaylistClick = (id) => {
    navigate(`/playlist/${id}`);
  };
  
  /**
   * Navega a la página de detalles de un artista
   * @param {string} id - ID del artista
   */
  const handleArtistClick = (id) => {
    navigate(`/artist/${id}`);
  };

  /**
   * Manejador placeholder para creación de playlist
   * Muestra notificación de funcionalidad en desarrollo
   */
  const handleCreatePlaylist = () => {
    toast('Próximamente', { 
      icon: '🚧',
      duration: 2000
    });
  };

  return (
    <MainLayout>
      <div className="flex flex-col gap-6">
        {/* --- ENCABEZADO CON CONTROLES --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
          {/* Título principal */}
          <h1 className="text-3xl font-bold text-white">Tu Biblioteca</h1>
          
          {/* Controles del lado derecho */}
          <div className="flex gap-4">
            {/* Botón de sincronización */}
            <button
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-full font-bold text-sm transition-all disabled:opacity-50"
              aria-label={syncMutation.isPending ? 'Sincronizando con Spotify...' : 'Sincronizar con Spotify'}
            >
              <RefreshCw 
                size={18} 
                className={syncMutation.isPending ? 'animate-spin' : ''} 
                aria-hidden="true"
              />
              {syncMutation.isPending ? 'Sincronizando...' : 'Sincronizar'}
            </button>

            {/* Selector de tabs (playlists / artistas) */}
            <div 
              className="flex items-center bg-[#121212] p-1 rounded-full border border-white/10"
              role="tablist"
              aria-label="Selector de tipo de contenido"
            >
              {/* Tab de Playlists */}
              <button
                onClick={() => setActiveTab('playlists')}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'playlists' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
                role="tab"
                aria-selected={activeTab === 'playlists'}
                aria-controls="playlists-panel"
              >
                <ListMusic size={18} aria-hidden="true" /> 
                <span className="hidden sm:inline">Playlists</span>
              </button>
              
              {/* Tab de Artistas */}
              <button
                onClick={() => setActiveTab('artists')}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'artists' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
                role="tab"
                aria-selected={activeTab === 'artists'}
                aria-controls="artists-panel"
              >
                <Mic2 size={18} aria-hidden="true" /> 
                <span className="hidden sm:inline">Artistas</span>
              </button>
            </div>
          </div>
        </div>

        {/* --- CONTENIDO PRINCIPAL --- */}
        {isLoading ? (
          /* Estado de carga */
          <div className="h-64 flex items-center justify-center">
            <Loader size="large" />
          </div>
        ) : (
          <>
            {/* --- PANEL: PLAYLISTS --- */}
            {activeTab === 'playlists' && (
              <div 
                className="animate-fade-in"
                id="playlists-panel"
                role="tabpanel"
                aria-labelledby="playlists-tab"
              >
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {/* Card para crear nueva playlist */}
                  <div 
                    onClick={handleCreatePlaylist}
                    className="p-4 rounded-xl bg-gradient-to-br from-purple-900/40 to-blue-900/40 border border-white/10 hover:border-white/30 cursor-pointer group flex flex-col items-center justify-center h-full min-h-[240px]"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleCreatePlaylist();
                        e.preventDefault();
                      }
                    }}
                    aria-label="Crear nueva playlist"
                  >
                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Plus size={32} className="text-white" aria-hidden="true" />
                    </div>
                    <h3 className="font-bold text-white">Crear Playlist</h3>
                  </div>

                  {/* Grid de playlists existentes */}
                  {playlists.map((playlist) => (
                    <PlaylistCard 
                      key={playlist.safeId} // USAMOS EL ID SEGURO del hook
                      playlist={playlist} 
                      onClick={() => handlePlaylistClick(playlist.safeId)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* --- PANEL: ARTISTAS --- */}
            {activeTab === 'artists' && (
              <div 
                className="animate-fade-in"
                id="artists-panel"
                role="tabpanel"
                aria-labelledby="artists-tab"
              >
                {artists.length > 0 ? (
                  /* Grid de artistas seguidos */
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {artists.map((item) => (
                      <ArtistCard 
                        key={item.safeId} // USAMOS EL ID SEGURO del hook
                        artist={item.artist} // Pasamos el objeto interno ya normalizado
                        onClick={() => handleArtistClick(item.safeId)}
                      />
                    ))}
                  </div>
                ) : (
                  /* Estado vacío: No hay artistas seguidos */
                  <div className="text-center py-20 bg-white/5 rounded-xl border border-dashed border-white/10">
                    <Mic2 size={48} className="mx-auto text-gray-500 mb-4" aria-hidden="true" />
                    <h3 className="text-xl font-bold text-white mb-2">No sigues a ningún artista</h3>
                    <p className="text-gray-400 text-sm">
                      Los artistas que sigues aparecerán aquí
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default Library;