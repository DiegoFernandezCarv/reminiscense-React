import React from 'react';
import { Music, User, Play } from 'lucide-react';
import { useCardPlayback } from '../../hooks/useCardPlayback';

/**
 * Componente PlaylistCard - Tarjeta visual para playlists con diseño moderno y efectos interactivos
 * 
 * Características principales:
 * - Diseño con gradientes y efectos hover sofisticados
 * - Normalización de datos compatibles con backend/frontend/Spotify
 * - Botón de reproducción directa integrado con hook useCardPlayback
 * - Información completa: imagen, nombre, descripción, creador, número de canciones
 * - Sistema de tamaños configurables (sm, md, lg)
 * - Componente Skeleton para estados de carga
 * - Componente Grid para organizar múltiples tarjetas
 * - Accesibilidad y soporte para navegación por teclado
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.playlist - Datos de la playlist
 * @param {string|number} props.playlist.playlist_id - ID de la playlist (backend)
 * @param {string|number} props.playlist.id - ID alternativo de la playlist
 * @param {string} props.playlist.name - Nombre de la playlist
 * @param {string} props.playlist.owner - Creador de la playlist
 * @param {Object} props.playlist.user - Objeto de usuario creador
 * @param {string} props.playlist.description - Descripción de la playlist
 * @param {number} props.playlist.total_tracks - Número de canciones
 * @param {string} props.playlist.cover_image_url - URL de imagen de portada
 * @param {string} props.playlist.image_url - URL alternativa de imagen
 * @param {string} props.playlist.image - URL simple de imagen
 * @param {Function} props.onClick - Función al hacer clic en la tarjeta
 * @param {Function} props.onPlay - Función al hacer clic en reproducir (legacy, usar handlePlay del hook)
 * @param {boolean} [props.showUser=true] - Mostrar información del creador
 * @param {string} [props.size='md'] - Tamaño de la tarjeta: 'sm', 'md', 'lg'
 * @returns {JSX.Element|null} Componente PlaylistCard o null si no hay datos de playlist
 * 
 * @example
 * // Uso básico
 * <PlaylistCard
 *   playlist={{
 *     playlist_id: 123,
 *     name: 'Mis Favoritas',
 *     owner: 'Usuario123',
 *     description: 'Mis canciones favoritas',
 *     total_tracks: 25,
 *     cover_image_url: 'https://example.com/image.jpg'
 *   }}
 *   onClick={(id) => navigate(`/playlist/${id}`)}
 * />
 * 
 * @example
 * // Con datos de Spotify
 * <PlaylistCard
 *   playlist={{
 *     id: 'spotify:playlist:123',
 *     name: 'Top 50 Global',
 *     owner: 'Spotify',
 *     total_tracks: 50,
 *     images: [{ url: 'https://spotify.com/image.jpg' }]
 *   }}
 * />
 * 
 * @example
 * // Playlist sin imagen
 * <PlaylistCard
 *   playlist={{
 *     id: 456,
 *     name: 'Playlist Personal',
 *     owner: 'Yo',
 *     total_tracks: 10
 *   }}
 *   showUser={false}
 *   size="sm"
 * />
 * 
 * @example
 * // Uso con Grid
 * <PlaylistCard.Grid columns={4} gap={6}>
 *   {playlists.map(playlist => (
 *     <PlaylistCard key={playlist.id} playlist={playlist} />
 *   ))}
 * </PlaylistCard.Grid>
 * 
 * @example
 * // Skeleton para carga
 * <PlaylistCard.Skeleton size="md" />
 */
const PlaylistCard = ({ 
  playlist, 
  onClick, 
  onPlay, 
  showUser = true, 
  size = 'md' 
}) => {
  const { handlePlay, isLoading } = useCardPlayback();
  
  // Validación: si no hay datos de playlist, no renderizar nada
  if (!playlist) return null;

  // --- NORMALIZACIÓN DE DATOS ---
  
  /**
   * ID de la playlist con prioridad:
   * 1. playlist_id (backend)
   * 2. id (alternativo)
   */
  const id = playlist.playlist_id || playlist.id;
  
  /**
   * Nombre de la playlist con valor por defecto
   */
  const name = playlist.name || 'Playlist sin nombre';
  
  /**
   * Creador de la playlist con prioridad:
   * 1. owner (string directo)
   * 2. user.username (objeto usuario)
   * 3. user (string alternativo)
   * 4. 'Usuario' (valor por defecto)
   */
  const owner = playlist.owner || playlist.user?.username || playlist.user || 'Usuario';
  
  /**
   * Descripción de la playlist (opcional)
   */
  const description = playlist.description || '';
  
  /**
   * Número de canciones con prioridad:
   * 1. total_tracks (backend)
   * 2. totalTracks (alternativo)
   * 3. 0 (valor por defecto)
   */
  const totalTracks = playlist.total_tracks || playlist.totalTracks || 0;
  
  /**
   * URL de imagen con prioridad y fallback:
   * 1. cover_image_url (backend)
   * 2. image_url (alternativo)
   * 3. image (simple)
   * 4. Placeholder con inicial del nombre
   */
  const image = playlist.cover_image_url || playlist.image_url || playlist.image || 
               `https://via.placeholder.com/400/1db954/ffffff?text=${encodeURIComponent(name.charAt(0))}`;

  // --- CONFIGURACIÓN DE TAMAÑOS ---
  
  /**
   * Mapeo de clases CSS según tamaño
   */
  const sizeClasses = {
    sm: {
      container: 'p-3',
      image: 'h-32',
      title: 'text-sm',
      text: 'text-xs',
      icon: 'size-4'
    },
    md: {
      container: 'p-4',
      image: 'h-40',
      title: 'text-base',
      text: 'text-sm',
      icon: 'size-5'
    },
    lg: {
      container: 'p-5',
      image: 'h-48',
      title: 'text-lg',
      text: 'text-base',
      icon: 'size-6'
    }
  };

  const sizeConfig = sizeClasses[size];

  // --- MANEJADORES DE EVENTOS ---

  /**
   * Maneja el clic en la tarjeta completa
   * @param {Event} e - Evento de clic
   */
  const handleClick = (e) => {
    // Evitar navegación si se hizo clic en un botón de acción
    if (e.target.closest('button')) {
      return;
    }
    if (onClick && id) {
      onClick(id);
    }
  };

  /**
   * Maneja el clic en el botón de reproducción
   * @param {Event} e - Evento de clic
   */
  const handlePlayClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (isLoading) return;

    // Llamar al hook para reproducir la playlist
    handlePlay(playlist, 'playlist');
  };

  return (
    /**
     * Contenedor principal de la tarjeta
     * - card-gradient: Clase personalizada para gradiente de fondo
     * - Efectos de grupo para animaciones coordinadas
     * - Cursor pointer para indicar interactividad
     * - Posición relative para elementos absolutos internos
     * - Overflow hidden para efectos de imagen
     */
    <div 
      onClick={handleClick}
      className={`
        card-gradient
        ${sizeConfig.container} 
        rounded-2xl 
        cursor-pointer 
        group
        relative
        overflow-hidden
        hover:transform hover:scale-[1.02] transition-transform duration-300
      `}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && id) {
          onClick?.(id);
          e.preventDefault();
        }
      }}
      aria-label={`Ver playlist: ${name}`}
    >
      {/* Overlay de gradiente sutil en hover */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      {/* Contenedor de imagen */}
      <div className={`relative ${sizeConfig.image} mb-4 rounded-xl overflow-hidden shadow-xl`}>
        {/* Imagen de la playlist */}
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
          onError={(e) => {
            // Fallback en caso de error de carga de imagen
            e.target.onerror = null;
            e.target.src = `https://via.placeholder.com/400/1db954/ffffff?text=${encodeURIComponent(name.charAt(0))}`;
          }}
        />
        
        {/* Overlay con botón de reproducción (visible en hover) */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <button
            onClick={handlePlayClick}
            disabled={isLoading}
            className="absolute bottom-3 right-3 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center hover:scale-110 hover:bg-purple-400 transition-all shadow-2xl pointer-events-auto disabled:opacity-50 disabled:cursor-wait"
            aria-label={`Reproducir playlist ${name}`}
            title={`Reproducir ${name}`}
          >
            <Play size={20} fill="black" className="text-black ml-0.5" />
          </button>
        </div>
        
        {/* Badge con número de canciones */}
        {totalTracks > 0 && (
          <div 
            className="absolute top-3 right-3 bg-black/80 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full"
            aria-label={`${totalTracks} ${totalTracks === 1 ? 'canción' : 'canciones'}`}
          >
            {totalTracks} {totalTracks === 1 ? 'canción' : 'canciones'}
          </div>
        )}
        
        {/* Icono de playlist si no hay imagen */}
        {!playlist.cover_image_url && !playlist.image_url && !playlist.image && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-900/40 to-blue-900/40">
            <Music size={48} className="text-white/40" />
          </div>
        )}
      </div>
      
      {/* Información de la playlist */}
      <div className="space-y-2">
        {/* Nombre de la playlist */}
        <h3 
          className={`font-bold text-white truncate ${sizeConfig.title} group-hover:text-purple-300 transition-colors`}
          title={name}
        >
          {name}
        </h3>
        
        {/* Descripción (si existe) */}
        {description && (
          <p 
            className={`text-gray-400 line-clamp-2 ${sizeConfig.text} min-h-[2.5em]`}
            title={description}
            aria-label={`Descripción: ${description}`}
          >
            {description}
          </p>
        )}
        
        {/* Información del creador (opcional) */}
        {showUser && (
          <div 
            className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-800/50 group-hover:border-purple-500/20 transition-colors"
            aria-label={`Creado por ${owner}`}
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center flex-shrink-0">
              <User size={12} className="text-white" />
            </div>
            <span 
              className={`text-gray-400 truncate ${sizeConfig.text}`}
              title={`Creado por ${owner}`}
            >
              Por {owner}
            </span>
          </div>
        )}
      </div>
      
      {/* Indicador de hover (punto animado) */}
      <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
      </div>
    </div>
  );
};

/**
 * Componente Skeleton para estados de carga de PlaylistCard
 * @static
 * @param {Object} props - Propiedades del skeleton
 * @param {string} [props.size='md'] - Tamaño del skeleton
 * @returns {JSX.Element} Skeleton visual
 */
PlaylistCard.Skeleton = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: { 
      container: 'p-3', 
      image: 'h-32', 
      title: 'h-4', 
      text: 'h-3' 
    },
    md: { 
      container: 'p-4', 
      image: 'h-40', 
      title: 'h-5', 
      text: 'h-4' 
    },
    lg: { 
      container: 'p-5', 
      image: 'h-48', 
      title: 'h-6', 
      text: 'h-5' 
    }
  };

  const sizeConfig = sizeClasses[size];

  return (
    <div 
      className={`${sizeConfig.container} rounded-2xl bg-gray-900/50 animate-pulse`}
      role="status"
      aria-label="Cargando playlist..."
    >
      <div 
        className={`${sizeConfig.image} bg-gray-800/50 rounded-xl mb-4`} 
        aria-hidden="true"
      />
      <div className="space-y-2" aria-hidden="true">
        <div className={`${sizeConfig.title} bg-gray-800/50 rounded w-3/4`} />
        <div className={`${sizeConfig.text} bg-gray-800/50 rounded w-1/2`} />
        <div className="flex items-center gap-2 mt-3 pt-3">
          <div className="w-6 h-6 rounded-full bg-gray-800/50" />
          <div className={`${sizeConfig.text} bg-gray-800/50 rounded w-20`} />
        </div>
      </div>
    </div>
  );
};

/**
 * Componente Grid para organizar múltiples PlaylistCards
 * @static
 * @param {Object} props - Propiedades del grid
 * @param {React.ReactNode} props.children - PlaylistCards a organizar
 * @param {number} [props.columns=4] - Número de columnas (1-6)
 * @param {number} [props.gap=6] - Espacio entre elementos
 * @param {string} [props.className=''] - Clases CSS adicionales
 * @returns {JSX.Element} Contenedor grid
 */
PlaylistCard.Grid = ({ children, columns = 4, gap = 6, className = '' }) => {
  const gridClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
    6: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6'
  };

  return (
    <div 
      className={`grid ${gridClasses[columns] || gridClasses[4]} gap-${gap} ${className}`}
      role="grid"
      aria-label="Lista de playlists"
    >
      {children}
    </div>
  );
};

export default PlaylistCard;
