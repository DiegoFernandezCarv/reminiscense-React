import React from 'react';
import { useParams } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useQuery } from '@tanstack/react-query';
import { musicService } from '../api/music';
import Loader from '../components/common/Loader';
import SongCard from '../components/music/SongCard';
import { useAlbumPlaylist } from '../hooks/useAlbumPlaylist';
import { useAuthStore } from '../store/authStore';
import EntityHeader from '../components/common/EntityHeader';
import { 
  Play, 
  MoreHorizontal, 
  Clock, 
  Heart,
  Share2,
  PlusCircle,
  Music
} from 'lucide-react';

/**
 * Página de Playlist - Detalles y gestión de una playlist específica
 * 
 * Características principales:
 * - Visualización completa de una playlist con todas sus canciones
 * - Header informativo con imagen, título, descripción y estadísticas
 * - Lista de canciones con índices, información de álbum y duración
 * - Controles de reproducción (play completo, canciones individuales)
 * - Acciones sociales (favoritos, compartir, más opciones)
 * - Integración con hook personalizado useAlbumPlaylist para funcionalidades comunes
 * - Diseño responsive con secciones claramente diferenciadas
 * 
 * @component
 * @returns {JSX.Element} Página de playlist completa
 * 
 * @example
 * // Navegación a la página
 * navigate('/playlist/12345');
 * 
 * @routing
 * - Path: `/playlist/:id`
 * - Params: `id` - Identificador único de la playlist
 * 
 * @dependencies
 * - useAlbumPlaylist: Hook para funcionalidades comunes de álbumes/playlists
 * - EntityHeader: Componente reutilizable para cabeceras de contenido
 * - SongCard: Componente para mostrar canciones en formato lista
 * - React Query: Para gestión de datos y estado de carga
 * 
 * @sections
 * 1. Header: Información general de la playlist
 * 2. Acciones: Botones de reproducción y acciones sociales
 * 3. Lista: Canciones con información detallada
 * 4. Estado vacío: Cuando la playlist no tiene canciones
 */
const Playlist = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  
  // ========== CONSULTA DE DATOS ==========
  
  /**
   * Consulta: Obtener detalles completos de la playlist
   * @property {Object} data - Datos completos de la playlist
   * @property {boolean} isLoading - Estado de carga
   * @property {Function} refetch - Función para reintentar la consulta
   */
  const { data: playlist, isLoading, refetch } = useQuery({
    queryKey: ['playlist', id],
    queryFn: () => musicService.getPlaylistDetails(id),
    enabled: !!id, // Solo ejecutar si hay ID
  });

  // ========== HOOK PERSONALIZADO PARA FUNCIONALIDADES ==========
  
  /**
   * Hook useAlbumPlaylist: Proporciona funcionalidades comunes
   * - Normalización de datos
   * - Control de reproducción
   * - Estadísticas calculadas
   * - Manejo de acciones
   * 
   * @param {Object} playlist - Datos de la playlist
   * @param {Array} playlist.songs - Canciones de la playlist
   * @param {string} 'playlist' - Tipo de contenido
   */
  const {
    coverImage,              // URL de la imagen de portada
    title,                   // Título de la playlist
    contentType,             // Tipo de contenido (siempre 'Playlist')
    processedTracks,         // Canciones normalizadas
    stats,                   // Estadísticas: totalSongs, totalDurationFormatted
    isPlaying,               // Estado de reproducción actual
    handlePlay,              // Reproducir playlist completa
    handlePlayTrack,         // Reproducir canción específica
    handleFavorite,          // Agregar/remover de favoritos
    handleShare,             // Compartir playlist
    handleAddToPlaylist,     // Agregar a otra playlist
    handleMoreOptions        // Mostrar más opciones para una canción
  } = useAlbumPlaylist(playlist, playlist?.songs, 'playlist');

  // ========== ESTADO DE CARGA ==========

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader size="large" />
        </div>
      </MainLayout>
    );
  }

  // ========== DATOS DERIVADOS ==========
  
  /**
   * Propietario de la playlist
   * Prioridades: user → owner → usuario actual → 'Usuario'
   */
  const owner = playlist?.user || playlist?.owner || user?.username || 'Usuario';
  
  /**
   * Estadísticas de la playlist desde el hook
   */
  const { totalSongs, totalDurationFormatted } = stats;

  return (
    <MainLayout>
      {/* === HEADER BANNER INFORMATIVO === */}
      <EntityHeader 
        coverImage={coverImage}
        title={title}
        subtitle={contentType}
        description={playlist?.description}
        metaData={
          <>
            {/* Avatar y nombre del propietario */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-black font-bold text-xs">
                {owner.charAt(0).toUpperCase()}
              </div>
              <span className="text-white hover:underline cursor-pointer font-bold">
                {owner}
              </span>
            </div>
            
            {/* Separador */}
            <span className="text-gray-400">•</span>
            
            {/* Número de canciones */}
            <span>{totalSongs} {totalSongs === 1 ? 'canción' : 'canciones'}</span>
            
            {/* Separador */}
            <span className="text-gray-400">•</span>
            
            {/* Duración total */}
            <span className="text-gray-400 opacity-80">{totalDurationFormatted}</span>
          </>
        }
      />

      {/* === CONTENIDO PRINCIPAL (ACCIONES Y LISTA) === */}
      <div className="px-8 pb-10 bg-gradient-to-b from-[#121212]/50 to-[#121212] min-h-[500px]">
        
        {/* --- BOTONES DE ACCIÓN --- */}
        <div className="flex items-center gap-4 py-6 mb-2">
          {/* Botón Play principal */}
          <button 
            onClick={handlePlay}
            disabled={isPlaying || processedTracks.length === 0}
            className="w-14 h-14 bg-purple-500 rounded-full flex items-center justify-center hover:scale-105 hover:bg-green-400 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={isPlaying ? "Pausar playlist" : "Reproducir playlist completa"}
          >
            <Play size={28} fill="black" className="ml-1 text-black" />
          </button>
          
          {/* Botón Favorito */}
          <button 
            onClick={handleFavorite}
            className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group"
            aria-label="Agregar playlist a favoritos"
          >
            <Heart size={22} className="text-gray-300 group-hover:text-white" />
          </button>
          
          {/* Botón Compartir */}
          <button 
            onClick={handleShare}
            className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group"
            aria-label="Compartir playlist"
          >
            <Share2 size={22} className="text-gray-300 group-hover:text-white" />
          </button>
          
          {/* Botón Más opciones */}
          <button 
            className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group"
            aria-label="Más opciones para la playlist"
          >
            <MoreHorizontal size={22} className="text-gray-300 group-hover:text-white" />
          </button>
        </div>

        {/* --- LISTA DE CANCIONES --- */}
        {processedTracks.length > 0 ? (
          <>
            {/* Encabezados de la tabla */}
            <div className="grid grid-cols-12 gap-4 px-4 py-2 border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider mb-2">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-5 md:col-span-5">Título</div>
              <div className="col-span-3 hidden md:block">Álbum</div>
              <div className="col-span-2 hidden lg:block">Fecha agregada</div>
              <div className="col-span-1 text-right flex justify-end pr-8">
                <Clock size={16} aria-label="Duración" />
              </div>
            </div>

            {/* Lista de canciones */}
            <div className="flex flex-col">
              {processedTracks.map((track, index) => (
                <SongCard
                  key={track.song_id || index}
                  item={{
                    ...track,
                    uiImage: track.album_cover || track.image_url || '/default-track.jpg',
                    uiTitle: track.title,
                    uiSubtitle: track.artist_name,
                    album_name: track.album_title || 'Sencillo',
                    added_at: track.dateAdded
                  }}
                  variant="row"
                  index={index}
                  showIndex={true}
                  onPlay={() => handlePlayTrack(track)}
                  onMore={() => handleMoreOptions(track)}
                  type="track"
                />
              ))}
            </div>
          </>
        ) : (
          /* --- ESTADO VACÍO: Playlist sin canciones --- */
          <div className="text-center py-20 text-gray-500">
            <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-purple-900/30 to-pink-900/30 rounded-full flex items-center justify-center">
              <Music size={64} className="text-gray-600" aria-hidden="true" />
            </div>
            <p className="text-xl font-bold mb-2 text-white">
              Tu playlist está vacía
            </p>
            <p className="mb-6">
              Busca canciones y agrégalas para empezar a escuchar.
            </p>
            <button 
              onClick={() => refetch()}
              className="px-8 py-3 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform"
              aria-label="Buscar canciones para agregar"
            >
              Buscar canciones
            </button>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Playlist;