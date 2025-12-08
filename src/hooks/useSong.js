import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { usePlayerStore } from '../store/playerStore';
import { formatDuration } from '../utils/formatters';

/**
 * Hook personalizado useSong - Gestión completa de datos y acciones para canciones
 * 
 * Características principales:
 * - Normalización robusta de datos de canciones desde múltiples fuentes
 * - Identificación de canción actualmente en reproducción
 * - Generación de URIs para reproducción en Spotify
 * - Navegación a páginas de artista y álbum
 * - Formateo consistente de duración de canciones
 * - Integración con store global del reproductor
 * 
 * @hook
 * @param {Object} item - Objeto de datos de la canción (estructura flexible)
 * @param {Function} [onPlayProp] - Callback personalizado para reproducción (opcional)
 * @returns {Object} Objeto con datos normalizados y funciones de acción
 * @property {Object} songData - Datos normalizados de la canción
 * @property {boolean} isCurrentSong - Si esta canción es la que se está reproduciendo actualmente
 * @property {boolean} hasArtist - Si la canción tiene datos de artista válidos
 * @property {boolean} hasAlbum - Si la canción tiene datos de álbum válidos
 * @property {Object} actions - Funciones de acción para interacción
 * @property {Function} actions.onPlay - Función para reproducir la canción
 * @property {Function} actions.onArtistClick - Función para navegar al artista
 * @property {Function} actions.onAlbumClick - Función para navegar al álbum
 * 
 * @example
 * // Uso básico en un componente de canción
 * const { 
 *   songData, 
 *   isCurrentSong, 
 *   actions 
 * } = useSong(songItem, customPlayHandler);
 * 
 * @example
 * // Integración con componente de lista
 * const SongListItem = ({ song }) => {
 *   const { songData, isCurrentSong, actions } = useSong(song);
 *   
 *   return (
 *     <div onClick={actions.onPlay}>
 *       <img src={songData.image} alt={songData.title} />
 *       <div>
 *         <h3 className={isCurrentSong ? 'playing' : ''}>{songData.title}</h3>
 *         <p>{songData.subtitle}</p>
 *         <span>{songData.duration}</span>
 *       </div>
 *     </div>
 *   );
 * };
 * 
 * @dependencies
 * - usePlayerStore: Store global del reproductor para estado de reproducción
 * - react-router-dom: Para navegación programática
 * - react-hot-toast: Para notificaciones de error
 * - formatDuration: Utilidad para formatear duración en milisegundos
 * 
 * @data-normalization
 * El hook maneja múltiples formatos de datos provenientes de:
 * - API de Spotify (formato oficial)
 * - Backend personalizado (formato custom)
 * - APIs de terceros (formatos variados)
 * 
 * Prioridades de normalización:
 * 1. Campos específicos de UI (uiImage, uiTitle, etc.)
 * 2. Campos de Spotify estándar
 * 3. Campos de backend personalizado
 * 4. Valores por defecto
 */
export const useSong = (item, onPlayProp) => {
  const navigate = useNavigate();
  const { startPlayback, currentTrack, isPlaying } = usePlayerStore();

  /**
   * Función auxiliar para obtener el ID más confiable de un objeto
   * @param {Object} obj - Objeto que puede contener IDs en diferentes propiedades
   * @returns {string|number|null} El ID más confiable encontrado
   */
  const getBestId = (obj) => obj?.spotify_id || obj?.id || obj?.song_id || obj?.artist_id || obj?.safeId;

  /**
   * ID de la canción obtenido de múltiples fuentes posibles
   * @type {string|number|null}
   */
  const trackId = getBestId(item);

  /**
   * ID del artista obtenido de múltiples fuentes posibles
   * Prioridades:
   * 1. artist_id (directo)
   * 2. artists[0].id (array Spotify)
   * 3. artists[0].artist_id (array custom)
   * 4. artist.id (objeto anidado)
   * 5. artist.pk (primary key)
   * @type {string|number|null}
   */
  const artistId = 
    item?.artist_id || 
    item?.artists?.[0]?.id || 
    item?.artists?.[0]?.artist_id || 
    item?.artist?.id ||
    item?.artist?.pk;

  /**
   * ID del álbum obtenido de múltiples fuentes posibles
   * Prioridades:
   * 1. album_id (directo)
   * 2. album.id (objeto anidado Spotify)
   * 3. album.album_id (objeto anidado custom)
   * 4. album.pk (primary key)
   * @type {string|number|null}
   */
  const albumId = 
    item?.album_id || 
    item?.album?.id || 
    item?.album?.album_id || 
    item?.album?.pk;

  /**
   * Determina si esta canción es la que se está reproduciendo actualmente
   * Compara por ID o URI para mayor robustez
   * @type {boolean}
   */
  const isCurrentSong = isPlaying && (
    currentTrack?.id === trackId || 
    (item?.uri && currentTrack?.uri === item.uri)
  );

  /**
   * Objeto con datos normalizados de la canción
   * @type {Object}
   * @property {string|number|null} id - ID de la canción
   * @property {string} image - URL de la imagen (con fallbacks)
   * @property {string} title - Título de la canción (con fallbacks)
   * @property {string} subtitle - Artista(s) de la canción (con fallbacks)
   * @property {string} albumName - Nombre del álbum (con fallbacks)
   * @property {string} duration - Duración formateada (mm:ss)
   * @property {string} dateAdded - Fecha de adición (si está disponible)
   */
  const songData = {
    id: trackId,
    
    // Prioridades para imagen:
    // 1. Imagen específica para UI
    // 2. Imagen del álbum (Spotify)
    // 3. URL de imagen directa
    // 4. URL de portada del álbum
    // 5. Imagen por defecto
    image: item?.uiImage || 
           item?.album?.images?.[0]?.url || 
           item?.image_url || 
           item?.album_cover || 
           '/default-track.jpg',

    // Prioridades para título:
    // 1. Título específico para UI
    // 2. Campo 'name' (Spotify)
    // 3. Campo 'title'
    // 4. Texto por defecto
    title: item?.uiTitle || item?.name || item?.title || 'Sin título',

    // Prioridades para artista(s):
    // 1. Subtítulo específico para UI
    // 2. Nombre de artista directo
    // 3. Array de artistas (Spotify)
    // 4. Artista anidado
    // 5. Texto por defecto
    subtitle: item?.uiSubtitle || 
              item?.artist_name || 
              (Array.isArray(item?.artists) ? item.artists.map(a => a.name).join(', ') : null) || 
              item?.artist?.name ||
              'Artista desconocido',

    // Prioridades para nombre de álbum:
    // 1. Nombre directo del álbum
    // 2. Nombre del álbum anidado
    // 3. Guión como indicador de ausencia
    albumName: item?.album_name || item?.album?.name || '—',

    // Duración formateada:
    // Usa formatDuration sobre cualquier valor numérico disponible
    // Prioridades: duration_ms (Spotify) → duration → 0 por defecto
    duration: formatDuration(item?.duration_ms || item?.duration || 0),
    
    // Fecha de adición (si está disponible)
    dateAdded: item?.added_at || ''
  };

  /**
   * Maneja el clic en reproducir la canción
   * @param {Event} [e] - Evento del clic (opcional)
   */
  const handlePlayClick = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    // Usar callback personalizado si se proporcionó
    if (onPlayProp) {
      onPlayProp(item);
    } else {
      // Construir URI de Spotify para reproducción
      const uri = item.uri || item.spotify_uri || (trackId ? `spotify:track:${trackId}` : null);
      
      // Validar que tengamos una URI para reproducir
      if (!uri) {
        return toast.error("No se puede reproducir (Falta URI)");
      }

      // Construir objeto de canción para el reproductor
      const trackToPlay = {
        ...item,
        id: trackId,
        uri,
        title: songData.title,
        artist: songData.subtitle,
        image: songData.image
      };
      
      // Iniciar reproducción con la canción actual como único elemento
      startPlayback([trackToPlay], 0);
    }
  };

  /**
   * Maneja el clic en el nombre del artista
   * Navega a la página del artista si hay un ID válido
   * @param {Event} [e] - Evento del clic (opcional)
   */
  const handleArtistClick = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (artistId) navigate(`/artist/${artistId}`);
  };

  /**
   * Maneja el clic en el nombre del álbum
   * Navega a la página del álbum si hay un ID válido
   * @param {Event} [e] - Evento del clic (opcional)
   */
  const handleAlbumClick = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (albumId) navigate(`/album/${albumId}`);
  };

  return {
    songData,
    isCurrentSong,
    hasArtist: !!artistId,
    hasAlbum: !!albumId,
    actions: {
      onPlay: handlePlayClick,
      onArtistClick: handleArtistClick,
      onAlbumClick: handleAlbumClick
    }
  };
};