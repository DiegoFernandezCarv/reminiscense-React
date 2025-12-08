import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { usePlayerStore } from '../store/playerStore';

export const useSong = (item, onPlayProp) => {
  const navigate = useNavigate();
  const { startPlayback, currentTrack, isPlaying } = usePlayerStore();

  // --- 1. NORMALIZACIÓN DE DATOS ---
  
  // Helper para buscar el mejor ID disponible
  const getBestId = (obj) => obj?.spotify_id || obj?.id || obj?.song_id || obj?.artist_id || obj?.safeId;
  
  const trackId = getBestId(item);

  // Extraer ID del Artista (Buscamos en todas las estructuras posibles)
  const artistId = 
    item?.artist_id || 
    item?.artists?.[0]?.id || 
    item?.artists?.[0]?.artist_id || 
    item?.artist?.id ||
    item?.artist?.pk;

  // Extraer ID del Álbum
  const albumId = 
    item?.album_id || 
    item?.album?.id || 
    item?.album?.album_id || 
    item?.album?.pk;

  // --- 2. ESTADO DE REPRODUCCIÓN ---
  const isCurrentSong = isPlaying && (
    currentTrack?.id === trackId || 
    (item?.uri && currentTrack?.uri === item.uri)
  );

  // --- 3. DATOS VISUALES LIMPIOS ---
  const songData = {
    id: trackId,
    
    // Imagen
    image: item?.uiImage || 
           item?.album?.images?.[0]?.url || 
           item?.image_url || 
           item?.album_cover || 
           '/default-track.jpg',

    // Título
    title: item?.uiTitle || item?.name || item?.title || 'Sin título',

    // Subtítulo (Artista)
    subtitle: item?.uiSubtitle || 
              item?.artist_name || 
              (Array.isArray(item?.artists) 
                ? item.artists.map(a => a.name).join(', ') 
                : null) || 
              item?.artist?.name ||
              'Artista desconocido',

    // Álbum
    albumName: item?.album_name || item?.album?.name || '—',

    duration: item?.duration_formatted || item?.duration || "0:00",
    dateAdded: item?.added_at || ''
  };

  // --- 4. ACCIONES ---

  const handlePlayClick = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (onPlayProp) {
      onPlayProp(item);
    } else {
      // Auto-reproducción si no se pasa función externa
      const uri = item.uri || item.spotify_uri || (trackId ? `spotify:track:${trackId}` : null);
      if (!uri) return toast.error("No se puede reproducir (Falta URI)");

      const trackToPlay = {
        ...item,
        id: trackId,
        uri,
        title: songData.title,
        artist: songData.subtitle,
        image: songData.image
      };
      startPlayback([trackToPlay], 0);
    }
  };

  const handleArtistClick = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (artistId) {
      navigate(`/artist/${artistId}`);
    } else {
      // Solo mostramos error si intentó navegar y no pudo
      console.warn('ID de artista no encontrado en:', item);
    }
  };

  const handleAlbumClick = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (albumId) {
      navigate(`/album/${albumId}`);
    }
  };

  return {
    songData,
    isCurrentSong,
    // Banderas para saber si mostrar enlaces
    hasArtist: !!artistId,
    hasAlbum: !!albumId,
    actions: {
      onPlay: handlePlayClick,
      onArtistClick: handleArtistClick,
      onAlbumClick: handleAlbumClick
    }
  };
};