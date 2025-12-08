import React from 'react';
import { Play, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import { useCardPlayback } from '../../hooks/useCardPlayback'; 

/**
 * Componente AlbumCard - Tarjeta visual para álbumes con múltiples variantes y funcionalidades
 * 
 * Características principales:
 * - Dos variantes de diseño: 'default' (completa) y 'minimal' (compacta)
 * - Reproducción directa de álbumes usando hook useCardPlayback
 * - Gestión de favoritos con feedback visual
 * - Navegación a página de detalles del álbum
 * - Normalización robusta de datos de álbumes desde diferentes fuentes
 * - Responsive con tamaños configurables (sm, md, lg)
 * - Skeleton loading incluido
 * - Componente Grid para organizar múltiples tarjetas
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.album - Datos del álbum (estructura flexible)
 * @param {Function} [props.onClick] - Función personalizada al hacer clic en la tarjeta
 * @param {Function} [props.onFavoriteClick] - Función para manejar favoritos
 * @param {boolean} [props.isFavorite=false] - Estado de favorito del álbum
 * @param {string} [props.className=''] - Clases CSS adicionales
 * @param {boolean} [props.hoverEffect=true] - Habilita efectos hover
 * @param {string} [props.size='md'] - Tamaño de la tarjeta: 'sm', 'md', 'lg'
 * @param {boolean} [props.showActions=true] - Muestra botones de acción (play, favorito)
 * @param {boolean} [props.showYear=true] - Muestra año de lanzamiento
 * @param {boolean} [props.showTrackCount=true] - Muestra número de canciones
 * @param {string} [props.variant='default'] - Variante de diseño: 'default', 'minimal'
 * @returns {JSX.Element|null} Componente AlbumCard o null si no hay datos de álbum
 * 
 * @example
 * // Tarjeta de álbum estándar
 * <AlbumCard
 *   album={albumData}
 *   onFavoriteClick={(album) => toggleFavorite(album.id)}
 *   isFavorite={isFavorite}
 * />
 * 
 * @example
 * // Variante minimalista para listas compactas
 * <AlbumCard
 *   album={albumData}
 *   variant="minimal"
 *   size="sm"
 * />
 * 
 * @example
 * // Tarjeta sin botones de acción
 * <AlbumCard
 *   album={albumData}
 *   showActions={false}
 *   showTrackCount={false}
 * />
 * 
 * @example
 * // Uso con Grid para mostrar múltiples álbumes
 * <AlbumCard.Grid columns={4} gap={6}>
 *   {albums.map(album => (
 *     <AlbumCard key={album.id} album={album} />
 *   ))}
 * </AlbumCard.Grid>
 * 
 * @example
 * // Skeleton para estados de carga
 * <AlbumCard.Skeleton size="md" />
 */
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
  
  // Validación: si no hay datos de álbum, no renderizar nada
  if (!album) return null;

  // Configuración de estilos según el prop 'size'
  const sizeClasses = {
    sm: { 
      card: 'p-3', 
      image: 'h-32', 
      title: 'text-sm', 
      subtitle: 'text-xs', 
      icon: 'size-4' 
    },
    md: { 
      card: 'p-4', 
      image: 'h-40', 
      title: 'text-base', 
      subtitle: 'text-sm', 
      icon: 'size-5' 
    },
    lg: { 
      card: 'p-6', 
      image: 'h-48', 
      title: 'text-lg', 
      subtitle: 'text-base', 
      icon: 'size-6' 
    }
  };

  const sizeConfig = sizeClasses[size];

  // --- LÓGICA DE NORMALIZACIÓN DE DATOS (Compartida) ---
  
  /**
   * Normaliza el ID del álbum desde diferentes propiedades
   * @type {string|number}
   */
  const albumId = album.album_id || album.id;

  /**
   * Normaliza la URL de la imagen del álbum desde diferentes propiedades
   * Prioridad:
   * 1. images[0].url (Spotify)
   * 2. image_url
   * 3. image
   * 4. cover_image_url
   * @type {string}
   */
  const albumImage = album.images?.[0]?.url || album.image_url || album.image || album.cover_image_url;

  /**
   * Normaliza los nombres de artistas desde diferentes estructuras
   * Prioridad:
   * 1. Array artists[{name}]
   * 2. Objeto artist.name
   * 3. artist_name
   * 4. String artist
   * @type {string}
   */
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

  /**
   * Extrae el año de lanzamiento desde diferentes formatos de fecha
   * @type {string|number}
   */
  const releaseYear = album.release_date 
    ? new Date(album.release_date).getFullYear()
    : album.release_year || '';

  // --- MANEJADORES DE EVENTOS ---

  /**
   * Maneja el clic en la tarjeta completa (excluye botones)
   * @param {Event} e - Evento de clic
   */
  const handleCardClick = (e) => {
    // Evitar navegación si se hizo clic en un botón
    if (e.target.closest('button')) return;
    
    // Validar que exista un ID de álbum
    if (!albumId) {
      console.error('❌ No hay albumId válido:', album);
      return;
    }

    // Usar callback personalizado o navegar por defecto
    if (onClick) {
      onClick(albumId);
    } else {
      navigate(`/album/${albumId}`);
    }
  };

  /**
   * Maneja el clic en el botón de reproducción
   * @param {Event} e - Evento de clic
   */
  const handlePlayClick = (e) => {
    e.stopPropagation(); // Evitar navegar al detalle
    e.preventDefault();
    if (isLoading) return;
    
    // Llamar al hook para reproducir el álbum
    handlePlay(album, 'album');
  };

  /**
   * Maneja el clic en el botón de favoritos
   * @param {Event} e - Evento de clic
   */
  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onFavoriteClick?.(album);
  };

  // --- 2. VARIANTE MINIMAL (Diseño compacto) ---
  if (variant === 'minimal') {
    return (
      <Card
        className={`album-card group overflow-hidden cursor-pointer p-3 bg-white/5 hover:bg-white/10 transition-all rounded-lg ${className}`}
        hoverEffect={false}
        onClick={handleCardClick}
      >
        {/* Imagen cuadrada con aspecto 1:1 */}
        <div className="relative mb-3">
          <div className="w-full aspect-square rounded-md overflow-hidden bg-[#282828] shadow-md relative">
            <img
              src={albumImage || '/default-album.jpg'}
              alt={album.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={(e) => { 
                e.target.onerror = null; 
                e.target.src = '/default-album.jpg'; 
              }}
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

  // --- 3. VARIANTE POR DEFECTO (Diseño original completo) ---
  return (
    <Card
      className={`album-card relative group overflow-hidden cursor-pointer ${sizeConfig.card} ${className}`}
      hoverEffect={hoverEffect}
      onClick={handleCardClick}
    >
      {/* Contenedor de imagen con efectos hover */}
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
            // Fallback visual si no hay imagen
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-black">
              <span className="text-2xl font-bold text-gray-600">
                {album.name?.charAt(0) || 'A'}
              </span>
            </div>
          )}
        </div>

        {/* Botones de Acción (solo se muestran al hacer hover) */}
        {showActions && (
          <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-10">
            {/* Botón PLAY para reproducir álbum */}
            <button
              onClick={handlePlayClick}
              disabled={isLoading}
              className="bg-purple-500 text-black p-3 rounded-full shadow-xl hover:scale-105 hover:bg-green-400 transition-transform disabled:opacity-50 disabled:cursor-wait"
              aria-label={`Reproducir ${album.name}`}
            >
              <Play size={20} fill="black" className="ml-0.5"/>
            </button>
            
            {/* Botón de Favoritos (condicional) */}
            {onFavoriteClick && (
              <button
                onClick={handleFavoriteClick}
                className="bg-white/10 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/20 transition-colors"
                aria-label={isFavorite ? "Quitar de favoritos" : "Añadir a favoritos"}
              >
                <Heart size={20} fill={isFavorite ? "white" : "transparent"} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Información textual del álbum */}
      <div className="space-y-1">
        <h3 className={`font-bold text-white truncate ${sizeConfig.title}`} title={album.name}>
          {album.name}
        </h3>
        <p className={`text-gray-400 truncate ${sizeConfig.subtitle} hover:text-white transition-colors`}>
          {artistNames}
        </p>
        
        {/* Año de lanzamiento (condicional) */}
        {(showYear && releaseYear) && (
            <p className="text-xs text-gray-500 mt-1">
                {releaseYear} • Álbum
            </p>
        )}
        
        {/* Conteo de canciones (condicional) */}
        {(showTrackCount && album.total_tracks) && (
            <p className="text-xs text-gray-500">
                {album.total_tracks} {album.total_tracks === 1 ? 'canción' : 'canciones'}
            </p>
        )}
      </div>
    </Card>
  );
};

/**
 * Componente Skeleton para estados de carga de AlbumCard
 * @static
 * @param {Object} props - Propiedades del skeleton
 * @param {string} [props.size='md'] - Tamaño del skeleton
 * @returns {JSX.Element} Skeleton visual
 */
AlbumCard.Skeleton = ({ size = 'md' }) => {
    // Lógica de skeleton simplificada para ejemplo
    return (
      <div className="bg-white/5 rounded-lg animate-pulse p-4 h-64">
        {/* Contenedor de imagen skeleton */}
        <div className="w-full h-40 bg-gray-700 rounded-lg mb-4"></div>
        
        {/* Líneas de texto skeleton */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-700 rounded w-3/4"></div>
          <div className="h-3 bg-gray-700 rounded w-1/2"></div>
        </div>
      </div>
    );
};

/**
 * Componente Grid para organizar múltiples AlbumCards
 * @static
 * @param {Object} props - Propiedades del grid
 * @param {React.ReactNode} props.children - AlbumCards a organizar
 * @param {number} [props.columns=4] - Número de columnas (1-6)
 * @param {number} [props.gap=6] - Espacio entre elementos
 * @param {string} [props.className=''] - Clases CSS adicionales
 * @returns {JSX.Element} Contenedor grid
 */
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
