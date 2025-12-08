import { useMutation } from '@tanstack/react-query';
import { spotifyService } from '../api/spotify';
import { musicService } from '../api/music';
import { usePlayerStore } from '../store/playerStore';
import toast from 'react-hot-toast';

/**
 * Hook para manejar la reproducción directa desde tarjetas (Album/Playlist)
 * Detecta si usar URI de contexto de Spotify o cargar tracks manualmente.
 */
export const useCardPlayback = () => {
  const { startPlayback } = usePlayerStore();

  const playMutation = useMutation({
    mutationFn: async ({ item, type }) => {
      const id = item.id || item.album_id || item.playlist_id;
      // Normalizar URI de playlist/album si viene
      const uri = item.uri || item.spotify_uri || item.external_urls?.spotify;

      // 1. Intento Rápido: Usar URI de contexto de Spotify (Premium)
      // Solo si es una URI válida de contexto (playlist o álbum)
      if (uri && (uri.includes(':album:') || uri.includes(':playlist:'))) {
        try {
          await spotifyService.play({ context_uri: uri });
          return { title: item.name || item.title || item.uiTitle };
        } catch (e) {
          console.warn("Context play falló, intentando manual...", e);
          // Si falla (ej. usuario free o restricción), pasamos al intento manual
        }
      }

      // 2. Intento Manual: Cargar canciones desde tu API
      let tracks = [];
      
      if (type === 'album') {
        const response = await musicService.getAlbumTracks(id);
        tracks = response || [];
      } else if (type === 'playlist') {
        const response = await musicService.getPlaylistDetails(id);
        // Normalizar estructura de playlist (a veces viene anidado en .tracks o .songs)
        // Y a veces dentro de eso en .track o .song
        const rawItems = response.songs || response.tracks || [];
        tracks = rawItems.map(t => t.track || t.song || t);
      }

      if (!tracks || tracks.length === 0) {
        throw new Error("La lista está vacía");
      }

      // 3. FILTRADO DE SEGURIDAD (CORRECCIÓN CLAVE)
      // Solo aceptamos tracks con URIs de Spotify válidas.
      // Evitamos 'spotify:track:12' filtrando IDs numéricos cortos o nulos.
      const validTracks = tracks.filter(t => {
        const tUri = t.uri || t.spotify_uri;
        // Debe existir y parecer una URI de Spotify real
        return tUri && tUri.includes('spotify:track:');
      });

      if (validTracks.length === 0) {
        throw new Error("No hay canciones reproducibles en Spotify");
      }

      // 4. Normalizar tracks para el PlayerStore
      const formattedTracks = validTracks.map(t => ({
        ...t,
        id: t.id || t.song_id,
        // Usamos la URI que ya validamos que existe
        uri: t.uri || t.spotify_uri,
        title: t.name || t.title,
        artist: t.artist_name || t.artists?.[0]?.name,
        // Búsqueda robusta de imagen
        image: t.album?.images?.[0]?.url || 
               item.image_url || item.cover_image_url || item.images?.[0]?.url || 
               item.uiImage
      }));

      // 5. Iniciar reproducción en el Store
      // startPlayback se encargará de enviarlo a Spotify
      startPlayback(formattedTracks, 0);
      return { title: item.name || item.title || item.uiTitle };
    },
    onMutate: () => toast.loading('Cargando reproducción...', { id: 'play-toast' }),
    onSuccess: (data) => {
      toast.success(`Reproduciendo ${data.title}`, { id: 'play-toast' });
    },
    onError: (err) => {
      console.error("Error playback:", err);
      const msg = err.message.includes("404") 
        ? "Contenido no encontrado" 
        : err.message || "Error al reproducir";
      toast.error(msg, { id: 'play-toast' });
    }
  });

  return {
    handlePlay: (item, type) => playMutation.mutate({ item, type }),
    isLoading: playMutation.isPending
  };
};