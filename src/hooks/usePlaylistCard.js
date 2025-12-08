import { useNavigate } from 'react-router-dom';
import { spotifyService } from '../api/spotify';
import toast from 'react-hot-toast';

/**
 * Hook personalizado para manejar la lógica de PlaylistCard
 */
const usePlaylistCard = () => {
  const navigate = useNavigate();

  /**
   * Manejar clic en la tarjeta de playlist
   */
  const handlePlaylistClick = (playlistId) => {
    navigate(`/playlist/${playlistId}`);
  };

  /**
   * Reproducir una playlist
   */
  const handlePlayPlaylist = async (playlist) => {
    try {
      if (playlist.uri) {
        await spotifyService.play({ context_uri: playlist.uri });
        toast.success(`Reproduciendo ${playlist.name}`);
      } else if (playlist.spotify_id) {
        await spotifyService.play({ context_uri: `spotify:playlist:${playlist.spotify_id}` });
        toast.success(`Reproduciendo ${playlist.name}`);
      } else {
        toast.error('No se puede reproducir esta playlist');
      }
    } catch (error) {
      console.error('Error al reproducir playlist:', error);
      toast.error('Error al reproducir la playlist');
    }
  };

  /**
   * Formatear datos de playlist para la tarjeta
   */
  const formatPlaylistData = (playlist) => {
    // Compatibilidad con diferentes fuentes de datos
    return {
      id: playlist.id || playlist.playlist_id,
      playlist_id: playlist.playlist_id || playlist.id,
      name: playlist.name,
      description: playlist.description,
      owner: playlist.owner || playlist.user?.display_name || playlist.user?.username || 'Usuario',
      user: playlist.user,
      cover_image_url: playlist.cover_image_url || playlist.image_url || playlist.images?.[0]?.url,
      total_tracks: playlist.total_tracks || playlist.tracks?.total || 0,
      uri: playlist.uri || playlist.external_urls?.spotify
    };
  };

  return {
    handlePlaylistClick,
    handlePlayPlaylist,
    formatPlaylistData
  };
};

export default usePlaylistCard;