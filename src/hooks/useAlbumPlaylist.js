import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { spotifyService } from '../api/spotify';
import { usePlayerStore } from '../store/playerStore';
import { formatDuration, formatTotalDuration, formatDate } from '../utils/formatters';

/**
 * Hook personalizado para manejar la lógica de álbumes y playlists
 * Mantiene toda la lógica de formateo y visualización original,
 * pero delega la reproducción al playerStore global.
 */
export const useAlbumPlaylist = (data, tracks, type = 'album') => {
  // 1. Conexión con el Store Global (Reproductor)
  const { startPlayback, currentTrack, isPlaying: storeIsPlaying } = usePlayerStore();
  
  // Estado local para interacciones UI inmediatas
  const [localIsPlaying, setLocalIsPlaying] = useState(false);

  // ==========================================
  // 2. HELPERS DE UTILIDAD Y FORMATEO
  // ==========================================

  // Helper crítico para encontrar IDs válidos
  const getBestId = (obj) => {
    if (!obj) return null;
    return obj.spotify_id || obj.id || obj.artist_id || obj.album_id || obj.playlist_id;
  };

  // ==========================================
  // 3. GETTERS DE INFORMACIÓN DEL CONTENEDOR
  // ==========================================

  const getCoverImage = () => {
    if (type === 'album') {
      return data?.images?.[0]?.url || data?.image_url || data?.image || '/default-album.jpg';
    }
    // Lógica para playlist
    return data?.cover_image_url || data?.image_url || data?.images?.[0]?.url || '/default-playlist.jpg';
  };

  const getTitle = () => {
    return data?.name || (type === 'album' ? 'Álbum sin nombre' : 'Playlist sin nombre');
  };

  const getContentType = () => {
    if (type === 'playlist') return 'Playlist';
    
    const albumType = data?.album_type;
    if (albumType === 'single') return 'Sencillo';
    if (albumType === 'compilation') return 'Compilación';
    return 'Álbum';
  };

  const getArtistInfo = () => {
    const artists = data?.artists || [];
    const primaryArtist = artists[0];
    const artistNames = artists.map(artist => artist.name).join(', ');
    
    return {
      artists,
      primaryArtist,
      artistNames
    };
  };

  // ==========================================
  // 4. LÓGICA DE EXTRACCIÓN DE IDs (Navegación)
  // ==========================================

  const extractArtistId = (track) => {
    return track.artist_id ||
           track.artists?.[0]?.id ||
           track.artists?.[0]?.artist_id ||
           track.artists?.[0]?.spotify_id ||
           track.song?.artist_id ||
           track.song?.artists?.[0]?.id ||
           null;
  };

  const extractAlbumId = (track) => {
    return track.album_id ||
           track.album?.id ||
           track.album?.album_id ||
           track.album?.spotify_id ||
           track.song?.album_id ||
           track.song?.album?.id ||
           null;
  };

  const processArtists = (track) => {
    if (track.artists && Array.isArray(track.artists) && track.artists.length > 0) {
      return track.artists.map(artist => ({
        name: artist.name || 'Artista desconocido',
        id: artist.id || artist.artist_id || artist.spotify_id,
        uri: artist.uri
      }));
    }
    // Fallback si viene plano
    if (track.artist_name) {
      const artistId = extractArtistId(track);
      return [{
        name: track.artist_name,
        id: artistId,
        uri: artistId ? `spotify:artist:${artistId}` : null
      }];
    }
    return [];
  };

  // ==========================================
  // 5. PROCESAMIENTO PRINCIPAL DE TRACKS
  // ==========================================
  
  /**
   * Transforma los datos crudos en un formato unificado para SongCard y el Player.
   * Maneja las diferencias estructurales entre Playlist (item.track) y Álbum (item directo).
   */
  const getProcessedTracks = useCallback(() => {
    if (!tracks || tracks.length === 0) return [];

    // --- CASO A: PLAYLIST ---
    if (type === 'playlist') {
      return tracks.map((item, index) => {
        // En playlists, a veces el track viene dentro de 'track' o 'song'
        const track = item.track || item.song || item;
        const trackId = getBestId(track) || `pl-track-${index}`;
        
        // Procesamiento de datos anidados
        const processedArtists = processArtists(track);
        const artistId = extractArtistId(track);
        const albumId = extractAlbumId(track);
        
        // Construcción URI segura
        let finalUri = track.uri || track.spotify_uri;
        if (!finalUri && track.id) finalUri = `spotify:track:${track.id}`;

        // Chequeo de reproducción
        const isCurrentSong = currentTrack?.id === trackId || currentTrack?.uri === finalUri;

        return {
          ...track,
          // Identificadores unificados
          id: trackId,
          song_id: trackId,
          originalIndex: index,
          
          // Datos visuales
          dateAdded: formatDate(item.added_at || item.date_added), // Fecha específica de playlist
          duration_formatted: formatDuration(track.duration_ms || track.duration),
          
          // Datos de Navegación (Planos)
          artist_id: artistId,
          artist_name: processedArtists[0]?.name || track.artist_name || 'Desconocido',
          artists: processedArtists,
          
          album_id: albumId,
          album_name: track.album?.name || track.album_name || 'Álbum',
          album_cover: track.album?.images?.[0]?.url || track.album_cover,
          
          // Datos para SongCard UI
          uiImage: track.album?.images?.[0]?.url || track.album_cover || track.image_url || '/default-track.jpg',
          uiTitle: track.name || track.title,
          uiSubtitle: processedArtists.map(a => a.name).join(', ') || track.artist_name,
          
          // Datos para Player
          uri: finalUri,
          spotify_uri: finalUri,
          
          // Estado
          is_playing: isCurrentSong && storeIsPlaying
        };
      });
    }

    // --- CASO B: ÁLBUM ---
    return tracks.map((track, index) => {
      const trackId = getBestId(track) || `alb-track-${index}`;
      
      // En álbumes, el artista suele ser el del álbum si no se especifica en el track
      const trackArtists = processArtists(track);
      const albumArtists = data?.artists || [];
      // Prioridad: Artistas del track > Artistas del álbum
      const finalArtists = trackArtists.length > 0 ? trackArtists : albumArtists.map(a => ({
          name: a.name,
          id: getBestId(a),
          uri: a.uri
      }));

      const primaryArtist = finalArtists[0] || { name: 'Desconocido', id: null };
      
      // URI
      let finalUri = track.uri || track.spotify_uri;
      if (!finalUri && track.id) finalUri = `spotify:track:${track.id}`;

      const isCurrentSong = currentTrack?.id === trackId || currentTrack?.uri === finalUri;

      return {
        ...track,
        id: trackId,
        song_id: trackId,
        originalIndex: index,
        duration_formatted: formatDuration(track.duration_ms || track.duration),
        
        // En álbumes no hay "date added", usamos track number si existe
        track_number: track.track_number,

        // Navegación
        artist_id: getBestId(primaryArtist),
        artist_name: primaryArtist.name,
        artists: finalArtists,
        
        // El álbum es el contenedor padre 'data'
        album_id: getBestId(data),
        album_name: data?.name,
        album_cover: data?.images?.[0]?.url, // La imagen es la del álbum
        
        // UI
        uiImage: data?.images?.[0]?.url || '/default-album.jpg', // Los tracks de álbum comparten portada
        uiTitle: track.name || track.title,
        uiSubtitle: finalArtists.map(a => a.name).join(', '),
        
        // Player
        uri: finalUri,
        spotify_uri: finalUri,
        
        is_playing: isCurrentSong && storeIsPlaying
      };
    });
  }, [tracks, data, type, currentTrack, storeIsPlaying]); // Dependencias para recalcular si algo cambia

  // === 6. EJECUCIÓN DEL PROCESAMIENTO (IMPORTANTE: ANTES DE LOS HANDLERS) ===
  // Esto genera la variable que antes daba error por no estar definida
  const processedTracks = getProcessedTracks();

  // Cálculo de estadísticas basado en los tracks procesados
  const getStats = () => {
    const totalDuration = processedTracks.reduce(
      (total, t) => total + (t.duration_ms || t.duration || 0), 
      0
    );
    return {
      totalSongs: processedTracks.length,
      totalDuration,
      totalDurationFormatted: formatTotalDuration(totalDuration)
    };
  };

  // ==========================================
  // 7. MANEJADORES DE ACCIONES (HANDLERS)
  // ==========================================

  // Botón "Play" Gigante del Header
  const handlePlay = () => {
    if (processedTracks.length > 0) {
      setLocalIsPlaying(true);
      // Enviamos toda la lista procesada al Store y empezamos en 0
      startPlayback(processedTracks, 0); 
      toast.success(`Reproduciendo ${getTitle()}`);
    } else {
      toast.error('No hay canciones disponibles para reproducir');
    }
  };

  // Clic en una fila de canción individual
  const handlePlayTrack = (track) => {
    // Buscamos el índice correcto en la lista ya procesada
    const index = processedTracks.findIndex(t => t.id === track.id);
    
    if (index !== -1) {
      // Reproducir contexto (cola completa) desde esta canción
      startPlayback(processedTracks, index);
    } else {
      // Fallback de seguridad (reproducir solo esta)
      console.warn("Canción no encontrada en contexto, reproduciendo individualmente.");
      startPlayback([track], 0);
    }
  };

  // Funciones auxiliares conservadas del original
  const handleFavorite = async () => {
    toast('Función de favoritos próximamente', { icon: '❤️' });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: getTitle(),
          text: `Escucha "${getTitle()}" en nuestra app`,
          url: window.location.href,
        });
      } catch (error) {
        if (error.name !== 'AbortError') console.error('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast('Enlace copiado al portapapeles', { icon: '📋' });
    }
  };

  const handleAddToPlaylist = () => {
    toast('Selecciona una playlist', { icon: '➕' });
  };

  const handleMoreOptions = (track) => {
    const trackTitle = track.title || track.name;
    toast(`Opciones para ${trackTitle}`, { icon: '⚙️' });
  };

  // ==========================================
  // 8. RETORNO DEL HOOK
  // ==========================================
  return {
    // Datos visuales
    coverImage: getCoverImage(),
    title: getTitle(),
    contentType: getContentType(),
    artistInfo: getArtistInfo(),
    
    // Datos lógicos
    processedTracks, // La lista lista para usarse
    stats: getStats(),
    
    // Helpers exportados
    formatDuration,
    formatTotalDuration,
    formatDate,
    
    // Estado
    isPlaying: (storeIsPlaying && processedTracks.some(t => t.id === currentTrack?.id)) || localIsPlaying,
    
    // Acciones
    handlePlay,
    handlePlayTrack,
    handleFavorite,
    handleShare,
    handleAddToPlaylist,
    handleMoreOptions
  };
};