import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { spotifyService } from '../api/spotify';
import toast from 'react-hot-toast';

// ============================================================
// HOOK DE ESTADO Y CONEXIÓN DE SPOTIFY
// ============================================================

/**
 * Consulta el estado de vinculación de Spotify
 */
const useSpotifyStatus = () => {
  return useQuery({
    queryKey: ['spotify-status'],
    queryFn: spotifyService.getStatus,
    staleTime: Infinity,
  });
};

/**
 * Consulta la reproducción actual con polling
 */
const useSpotifyPlayback = (isLinked) => {
  return useQuery({
    queryKey: ['spotify-playback'],
    queryFn: spotifyService.getCurrentPlayback,
    enabled: !!isLinked,
    refetchInterval: 1000,
  });
};

// ============================================================
// HOOKS DE CONTROL DE REPRODUCCIÓN
// ============================================================

/**
 * Hook para controlar el volumen de la música
 */

const useVolumeControl = () => {
  return useMutation({
    mutationFn: ({ volume }) => spotifyService.setVolume(volume),
    onError: () => toast.error('Error al ajustar volumen'),
  });
};

/**
 * Hook para controlar la reproducción de música
 */
const usePlayControl = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: spotifyService.play,
    onSuccess: () => {
      queryClient.invalidateQueries(['spotify-playback']);
    },
    onError: (err) => toast.error('Error al reproducir. Requiere Spotify Premium o dispositivo activo.'),
  });
};

/**
 * Hook para pausar la reproducción
 */
const usePauseControl = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: spotifyService.pause,
    onSuccess: () => queryClient.invalidateQueries(['spotify-playback']),
  });
};

/**
 * Hook para saltar a la siguiente canción
 */
const useNextTrackControl = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: spotifyService.next,
    onSuccess: () => queryClient.invalidateQueries(['spotify-playback']),
  });
};

/**
 * Hook para volver a la canción anterior
 */
const usePreviousTrackControl = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: spotifyService.previous,
    onSuccess: () => queryClient.invalidateQueries(['spotify-playback']),
  });
};

// ============================================================
// HOOK PRINCIPAL DE SPOTIFY
// ============================================================

/**
 * Hook personalizado para manejar toda la lógica de Spotify.
 * Utiliza React Query para manejar el estado asíncrono y el polling.
 */
export const useSpotify = () => {
  // Consultar estado de conexión
  const { data: status } = useSpotifyStatus();
  
  
  // Consultar reproducción actual (solo si está vinculado)
  const { data: playback } = useSpotifyPlayback(status?.spotify_linked);
  
  // Inicializar mutaciones de control
  const playMutation = usePlayControl();
  const pauseMutation = usePauseControl();
  const nextMutation = useNextTrackControl();
  const previousMutation = usePreviousTrackControl();
  const volumeMutation = useVolumeControl();

  return {
    // Estado
    isLinked: status?.spotify_linked,
    currentPlayback: playback,
    
    // Funciones de control
    play: (uri) => playMutation.mutate({ uri }),
    pause: () => pauseMutation.mutate(),
    next: () => nextMutation.mutate(),
    previous: () => previousMutation.mutate(),
    resume: () => playMutation.mutate(),
    setVolume: (volume) => volumeMutation.mutate({ volume }),
  };
};