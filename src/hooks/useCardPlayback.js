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
      const uri = item.uri || item.spotify_uri;

      // 1. Intento Rápido: Usar URI de contexto de Spotify (Premium)
      if (uri && (uri.includes(':album:') || uri.includes(':playlist:'))) {
        await spotifyService.play({ context_uri: uri });
        return { title: item.name || item.title };
      }

      // 2. Intento Manual: Cargar canciones si no hay contexto directo
      let tracks = [];
      
      if (type === 'album') {
        const response = await musicService.getAlbumTracks(id);
        tracks = response || [];
      } else if (type === 'playlist') {
        const response = await musicService.getPlaylistDetails(id);
        // Normalizar estructura de playlist (a veces viene anidado en .tracks o .songs)
        tracks = (response.songs || response.tracks || []).map(t => t.track || t.song || t);
      }

      if (!tracks || tracks.length === 0) {
        throw new Error("No se encontraron canciones para reproducir");
      }

      // 3. Normalizar tracks para el PlayerStore
      const formattedTracks = tracks.map(t => ({
        ...t,
        id: t.id || t.song_id,
        uri: t.uri || t.spotify_uri,
        title: t.name || t.title,
        artist: t.artist_name || t.artists?.[0]?.name,
        image: t.album?.images?.[0]?.url || item.image_url || item.cover_image_url || item.images?.[0]?.url
      }));

      // 4. Iniciar reproducción en el Store
      startPlayback(formattedTracks, 0);
      return { title: item.name || item.title };
    },
    onMutate: () => toast.loading('Cargando reproducción...'),
    onSuccess: (data) => {
      toast.dismiss();
      toast.success(`Reproduciendo ${data.title}`);
    },
    onError: (err) => {
      toast.dismiss();
      console.error(err);
      toast.error("No se pudo iniciar la reproducción");
    }
  });

  return {
    handlePlay: (item, type) => playMutation.mutate({ item, type }),
    isLoading: playMutation.isPending
  };
};