import React from 'react';
import { Play, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import { useCardPlayback } from '../../hooks/useCardPlayback'; 

const AlbumCard = ({
  album,
  onClick,
  onFavoriteClick,
  isFavorite = false,
  className = '',
  hoverEffect = true,
  size = 'md',
  showActions = true,
  showYear = true,
  showTrackCount = true,
  variant = 'default' // 1. AÑADIDO: Recibir el prop variant con valor por defecto
}) => {
  const navigate = useNavigate();
  const { handlePlay, isLoading } = useCardPlayback();
  
  if (!album) return null;

  // Configuración de estilos según el prop 'size'
  const sizeClasses = {
    sm: { card: 'p-3', image: 'h-32', title: 'text-sm', subtitle: 'text-xs', icon: 'size-4' },
    md: { card: 'p-4', image: 'h-40', title: 'text-base', subtitle: 'text-sm', icon: 'size-5' },
    lg: { card: 'p-6', image: 'h-48', title: 'text-lg', subtitle: 'text-base', icon: 'size-6' }
  };

  const sizeConfig = sizeClasses[size];

  // --- LÓGICA DE NORMALIZACIÓN DE DATOS (Compartida) ---
  
  const albumId = album.album_id || album.id;

  // Usamos la misma lógica robusta para la imagen en ambas variantes
  const albumImage = album.images?.[0]?.url || album.image_url || album.image || album.cover_image_url;

  let artistNames = 'Artista desconocido';
  if (album.artists && Array.isArray(album.artists) && album.artists.length > 0) {
    artistNames = album.artists.map(a => a.name).join(', ');
  } else if (album.artist && typeof album.artist === 'object') {
    artistNames = album.artist.name;
  } else if (album.artist_name) {
    artistNames = album.artist_name;
  } else if (album.artist && typeof album.artist === 'string') {
    artistNames = album.artist;
  }

  const releaseYear = album.release_date 
    ? new Date(album.release_date).getFullYear()
    : album.release_year || '';

  // --- MANEJADORES ---

  const handleCardClick = (e) => {
    if (e.target.closest('button')) return;
    
    if (!albumId) {
      console.error('❌ No hay albumId válido:', album);
      return;
    }

    if (onClick) {
      onClick(albumId);
    } else {
      navigate(`/album/${albumId}`);
    }
  };
    // --- NUEVO HANDLER DE PLAY ---
  const handlePlayClick = (e) => {
    e.stopPropagation(); // Evitar navegar al detalle
    e.preventDefault();
    if (isLoading) return;
    
    // Llamar al hook
    handlePlay(album, 'album');
  };

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onFavoriteClick?.(album);
  };

  // --- 2. VARIANTE MINIMAL ---
    if (variant === 'minimal') {
      return (
        <Card
          className={`album-card group overflow-hidden cursor-pointer p-3 bg-white/5 hover:bg-white/10 transition-all rounded-lg ${className}`}
          hoverEffect={false}
          onClick={handleCardClick}
        >
          {/* Imagen */}
          <div className="relative mb-3">
            {/* 
              CAMBIO CLAVE:
              1. 'aspect-square': Fuerza que la altura sea igual a la anchura automáticamente.
              2. Quitamos 'h-40': Ya no usamos altura fija.
            */}
            <div className="w-full aspect-square rounded-md overflow-hidden bg-[#282828] shadow-md relative">
              <img
                src={albumImage || '/default-album.jpg'}
                alt={album.name}
                // 'object-cover' asegura que la imagen llene el cuadrado sin estirarse
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                onError={(e) => { e.target.onerror = null; e.target.src = '/default-album.jpg'; }}
              />
            </div>
          </div>

          {/* Texto mínimo */}
          <div className="space-y-1">
            <h3 className="font-semibold text-white text-sm truncate" title={album.name}>
              {album.name}
            </h3>
            <p className="text-xs text-gray-400">
              {releaseYear || artistNames}
            </p>
          </div>
        </Card>
      );
    }

  // --- 3. VARIANTE POR DEFECTO (Original) ---
  return (
    <Card
      className={`album-card relative group overflow-hidden cursor-pointer ${sizeConfig.card} ${className}`}
      hoverEffect={hoverEffect}
      onClick={handleCardClick}
    >
      {/* Imagen */}
      <div className="relative mb-4">
        <div className={`w-full ${sizeConfig.image} rounded-lg overflow-hidden bg-[#282828] shadow-lg`}>
          {albumImage ? (
            <img
              src={albumImage}
              alt={album.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/default-album.jpg';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-black">
              <span className="text-2xl font-bold text-gray-600">{album.name?.charAt(0) || 'A'}</span>
            </div>
          )}
        </div>

        {/* Botones de Acción */}
        {showActions && (
          <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-10">
            {/* Botón PLAY conectado */}
            <button
              onClick={handlePlayClick}
              disabled={isLoading}
              className="bg-purple-500 text-black p-3 rounded-full shadow-xl hover:scale-105 hover:bg-green-400 transition-transform disabled:opacity-50 disabled:cursor-wait"
              aria-label={`Reproducir ${album.name}`}
            >
              <Play size={20} fill="black" className="ml-0.5"/>
            </button>
            
            {onFavoriteClick && (
              <button
                onClick={handleFavoriteClick}
                className="bg-white/10 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/20 transition-colors"
              >
                <Heart size={20} fill={isFavorite ? "white" : "transparent"} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Textos */}
      <div className="space-y-1">
        <h3 className={`font-bold text-white truncate ${sizeConfig.title}`} title={album.name}>
          {album.name}
        </h3>
        <p className={`text-gray-400 truncate ${sizeConfig.subtitle} hover:text-white transition-colors`}>
          {artistNames}
        </p>
        
        {(showYear && releaseYear) && (
            <p className="text-xs text-gray-500 mt-1">
                {releaseYear} • Álbum
            </p>
        )}
        
        {(showTrackCount && album.total_tracks) && (
            <p className="text-xs text-gray-500">
                {album.total_tracks} {album.total_tracks === 1 ? 'canción' : 'canciones'}
            </p>
        )}
      </div>
    </Card>
  );
};

// ... Skeleton y Grid se mantienen igual ...
AlbumCard.Skeleton = ({ size = 'md' }) => {
    // ... código existente ...
    return <div className="bg-white/5 rounded-lg animate-pulse p-4 h-64"></div>; // Simplificado para el ejemplo
};

AlbumCard.Grid = ({ children, columns = 4, gap = 6, className = '' }) => {
  const gridClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-4 lg:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-4 lg:grid-cols-6'
  };
  
  return (
    <div className={`grid ${gridClasses[columns] || gridClasses[4]} gap-${gap} ${className}`}>
      {children}
    </div>
  );
};

export default AlbumCard;