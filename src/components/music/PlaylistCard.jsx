import React from 'react';
import { Music, User, Play } from 'lucide-react';
import { useCardPlayback } from '../../hooks/useCardPlayback';

const PlaylistCard = ({ playlist, onClick, onPlay, showUser = true, size = 'md' }) => {
    const { handlePlay, isLoading } = useCardPlayback();
  if (!playlist) return null;

  // Mapeo de datos con compatibilidad backend/frontend
  const id = playlist.playlist_id || playlist.id;
  const name = playlist.name || 'Playlist sin nombre';
  const owner = playlist.owner || playlist.user?.username || playlist.user || 'Usuario';
  const description = playlist.description || '';
  const totalTracks = playlist.total_tracks || playlist.totalTracks || 0;
  
  // Imagen con placeholder elegante
  const image = playlist.cover_image_url || playlist.image_url || playlist.image || 
               `https://via.placeholder.com/400/1db954/ffffff?text=${encodeURIComponent(name.charAt(0))}`;

  // Configuración de tamaño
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

  // Manejar clic en la tarjeta
  const handleClick = (e) => {
    // Prevenir que el clic se propague si se hizo clic en un botón de acción
    if (e.target.closest('button')) {
      return;
    }
    if (onClick && id) {
      onClick(id);
    }
  };

  const handlePlayClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (isLoading) return;

    // Llamar al hook
    handlePlay(playlist, 'playlist');
  };

  return (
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
      `}
    >
      {/* Overlay de gradiente sutil */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      {/* Contenedor de imagen */}
      <div className={`relative ${sizeConfig.image} mb-4 rounded-xl overflow-hidden shadow-xl`}>
        {/* Imagen de la playlist */}
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <button
            onClick={handlePlayClick}
            disabled={isLoading}
            className="absolute bottom-3 right-3 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center hover:scale-110 hover:bg-purple-400 transition-all shadow-2xl pointer-events-auto disabled:opacity-50 disabled:cursor-wait"
            aria-label={`Reproducir playlist ${name}`}
          >
            <Play size={20} fill="black" className="text-black ml-0.5" />
          </button>
        </div>
        
        {/* Badge con número de canciones */}
        {totalTracks > 0 && (
          <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full">
            {totalTracks} {totalTracks === 1 ? 'canción' : 'canciones'}
          </div>
        )}
        
        {/* Icono de playlist si no hay imagen (Ajustado a Morado/Azul) */}
        {!playlist.cover_image_url && !playlist.image_url && !playlist.image && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-900/40 to-blue-900/40">
            <Music size={48} className="text-white/40" />
          </div>
        )}
      </div>
      
      {/* Información de la playlist */}
      <div className="space-y-2">
        {/* Nombre de la playlist (Hover ajustado a Morado Claro) */}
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
          >
            {description}
          </p>
        )}
        
        {/* Información del creador (Icono ajustado a Morado) */}
        {showUser && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-800/50 group-hover:border-purple-500/20 transition-colors">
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
      
      {/* Indicador de hover (Punto ajustado a Morado) */}
      <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
      </div>
    </div>
  );
};

/**
 * Componente de carga para PlaylistCard
 */
PlaylistCard.Skeleton = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: { container: 'p-3', image: 'h-32', title: 'h-4', text: 'h-3' },
    md: { container: 'p-4', image: 'h-40', title: 'h-5', text: 'h-4' },
    lg: { container: 'p-5', image: 'h-48', title: 'h-6', text: 'h-5' }
  };

  const sizeConfig = sizeClasses[size];

  return (
    <div className={`${sizeConfig.container} rounded-2xl bg-gray-900/50 animate-pulse`}>
      <div className={`${sizeConfig.image} bg-gray-800/50 rounded-xl mb-4`} />
      <div className="space-y-2">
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
 * Grid wrapper para playlists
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
    >
      {children}
    </div>
  );
};

export default PlaylistCard;