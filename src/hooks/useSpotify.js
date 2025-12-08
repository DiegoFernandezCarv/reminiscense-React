import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { spotifyService } from '../api/spotify';
import toast from 'react-hot-toast';

// ============================================================
// HOOK DE ESTADO Y CONEXIÓN DE SPOTIFY
// ============================================================

/**
 * Hook para consultar el estado de vinculación de Spotify del usuario
 * 
 * @hook
 * @returns {QueryResult} Resultado de la consulta con React Query
 * @property {Object} data - Estado de vinculación de Spotify
 * @property {boolean} data.spotify_linked - Indica si el usuario tiene Spotify vinculado
 * @property {boolean} isLoading - Estado de carga de la consulta
 * @property {Error} error - Error de la consulta (si existe)
 * 
 * @example
 * const { data, isLoading } = useSpotifyStatus();
 * const isLinked = data?.spotify_linked; // true/false
 */
const useSpotifyStatus = () => {
  return useQuery({
    queryKey: ['spotify-status'], // Clave única para el cache
    queryFn: spotifyService.getStatus, // Función que obtiene el estado
    staleTime: Infinity, // Los datos nunca se consideran "stale"
  });
};

/**
 * Hook para consultar la reproducción actual de Spotify con polling automático
 * 
 * @hook
 * @param {boolean} isLinked - Indica si Spotify está vinculado
 * @returns {QueryResult} Resultado de la consulta con actualizaciones cada segundo
 * @property {Object} data - Estado actual de reproducción
 * @property {Object} data.item - Canción actualmente en reproducción
 * @property {boolean} data.is_playing - Indica si está reproduciéndose
 * @property {number} data.progress_ms - Progreso actual en milisegundos
 * @property {boolean} isLoading - Estado de carga
 * @property {Error} error - Error de la consulta (si existe)
 * 
 * @example
 * const { data: playback } = useSpotifyPlayback(isLinked);
 * const currentTrack = playback?.item;
 * const isPlaying = playback?.is_playing;
 */
const useSpotifyPlayback = (isLinked) => {
  return useQuery({
    queryKey: ['spotify-playback'],
    queryFn: spotifyService.getCurrentPlayback, // Obtiene estado de reproducción
    enabled: !!isLinked, // Solo ejecuta si Spotify está vinculado
    refetchInterval: 1000, // Refresca cada segundo (1000ms) para polling
  });
};

// ============================================================
// HOOKS DE CONTROL DE REPRODUCCIÓN (MUTACIONES)
// ============================================================

/**
 * Hook para controlar el volumen de Spotify
 * 
 * @hook
 * @returns {MutationResult} Mutación para cambiar volumen
 * @property {Function} mutate - Función para cambiar volumen
 * @property {boolean} isLoading - Estado de carga de la mutación
 * @property {Error} error - Error de la mutación (si existe)
 * 
 * @example
 * const { mutate: setVolume } = useVolumeControl();
 * setVolume({ volume: 75 }); // Cambia volumen a 75%
 */
const useVolumeControl = () => {
  return useMutation({
    mutationFn: ({ volume }) => spotifyService.setVolume(volume), // Llama al servicio
    onError: () => toast.error('Error al ajustar volumen'), // Manejo de error
  });
};

/**
 * Hook para controlar la reproducción de música en Spotify
 * 
 * @hook
 * @returns {MutationResult} Mutación para reproducir música
 * @property {Function} mutate - Función para reproducir
 * @property {boolean} isLoading - Estado de carga de la mutación
 * @property {Error} error - Error de la mutación (si existe)
 * 
 * @example
 * const { mutate: play } = usePlayControl();
 * play({ uri: 'spotify:track:123' }); // Reproduce canción específica
 */
const usePlayControl = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: spotifyService.play, // Llama al servicio play
    onSuccess: () => {
      // Invalida la consulta de playback para forzar refresco
      queryClient.invalidateQueries(['spotify-playback']);
    },
    onError: (err) => {
      // Mensaje específico para error común (requiere Premium)
      toast.error('Error al reproducir. Requiere Spotify Premium o dispositivo activo.');
    },
  });
};

/**
 * Hook para pausar la reproducción en Spotify
 * 
 * @hook
 * @returns {MutationResult} Mutación para pausar reproducción
 * @property {Function} mutate - Función para pausar
 * @property {boolean} isLoading - Estado de carga de la mutación
 * @property {Error} error - Error de la mutación (si existe)
 * 
 * @example
 * const { mutate: pause } = usePauseControl();
 * pause(); // Pausa la reproducción actual
 */
const usePauseControl = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: spotifyService.pause, // Llama al servicio pause
    onSuccess: () => {
      // Invalida la consulta de playback para reflejar el cambio
      queryClient.invalidateQueries(['spotify-playback']);
    },
  });
};

/**
 * Hook para saltar a la siguiente canción en Spotify
 * 
 * @hook
 * @returns {MutationResult} Mutación para siguiente canción
 * @property {Function} mutate - Función para saltar a siguiente
 * @property {boolean} isLoading - Estado de carga de la mutación
 * @property {Error} error - Error de la mutación (si existe)
 * 
 * @example
 * const { mutate: next } = useNextTrackControl();
 * next(); // Salta a la siguiente canción
 */
const useNextTrackControl = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: spotifyService.next, // Llama al servicio next
    onSuccess: () => {
      // Invalida la consulta de playback para reflejar el cambio
      queryClient.invalidateQueries(['spotify-playback']);
    },
  });
};

/**
 * Hook para volver a la canción anterior en Spotify
 * 
 * @hook
 * @returns {MutationResult} Mutación para canción anterior
 * @property {Function} mutate - Función para volver atrás
 * @property {boolean} isLoading - Estado de carga de la mutación
 * @property {Error} error - Error de la mutación (si existe)
 * 
 * @example
 * const { mutate: previous } = usePreviousTrackControl();
 * previous(); // Vuelve a la canción anterior
 */
const usePreviousTrackControl = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: spotifyService.previous, // Llama al servicio previous
    onSuccess: () => {
      // Invalida la consulta de playback para reflejar el cambio
      queryClient.invalidateQueries(['spotify-playback']);
    },
  });
};

// ============================================================
// HOOK PRINCIPAL DE SPOTIFY (EXPORTO PRINCIPAL)
// ============================================================

/**
 * Hook personalizado principal para manejar toda la lógica de Spotify
 * 
 * Combina consultas y mutaciones para proporcionar una API completa:
 * - Estado de conexión
 * - Estado actual de reproducción (con polling automático)
 * - Controles de reproducción (play, pause, next, previous, volume)
 * 
 * @hook
 * @returns {Object} API completa para interacción con Spotify
 * @property {boolean} isLinked - Indica si Spotify está vinculado
 * @property {Object} currentPlayback - Estado actual de reproducción
 * @property {Function} play - Función para reproducir música
 * @property {Function} pause - Función para pausar reproducción
 * @property {Function} next - Función para siguiente canción
 * @property {Function} previous - Función para canción anterior
 * @property {Function} resume - Alias de play (para continuar reproducción)
 * @property {Function} setVolume - Función para ajustar volumen
 * 
 * @example
 * // Uso completo en un componente
 * const { 
 *   isLinked, 
 *   currentPlayback, 
 *   play, 
 *   pause, 
 *   next,
 *   setVolume 
 * } = useSpotify();
 * 
 * // Verificar estado
 * if (isLinked) {
 *   console.log('Reproduciendo:', currentPlayback?.item?.name);
 * }
 * 
 * // Controlar reproducción
 * const handlePlay = () => play({ uri: 'spotify:track:123' });
 * const handleVolumeChange = (vol) => setVolume(vol);
 * 
 * @architecture
 * - Consultas (Queries): Para obtener estado (cacheadas)
 * - Mutaciones (Mutations): Para modificar estado (acciones)
 * - Polling automático: Para mantener sincronizado el estado de reproducción
 * - Invalidation: Para sincronizar estado después de mutaciones
 * 
 * @dependencies
 * - React Query: Para manejo de estado asíncrono y cache
 * - Spotify Service: API layer para comunicarse con backend
 * - React Hot Toast: Para notificaciones de error
 */
export const useSpotify = () => {
  // 1. Consultar estado de conexión (vinculación)
  const { data: status } = useSpotifyStatus();
  
  // 2. Consultar reproducción actual (solo si está vinculado)
  const { data: playback } = useSpotifyPlayback(status?.spotify_linked);
  
  // 3. Inicializar mutaciones de control
  const playMutation = usePlayControl();
  const pauseMutation = usePauseControl();
  const nextMutation = useNextTrackControl();
  const previousMutation = usePreviousTrackControl();
  const volumeMutation = useVolumeControl();

  // 4. Retornar API unificada
  return {
    // --- ESTADO ---
    /**
     * Indica si el usuario tiene Spotify vinculado a su cuenta
     * @type {boolean|undefined}
     */
    isLinked: status?.spotify_linked,
    
    /**
     * Estado actual de reproducción de Spotify
     * Incluye canción actual, progreso, estado de reproducción, etc.
     * @type {Object|undefined}
     */
    currentPlayback: playback,
    
    // --- FUNCIONES DE CONTROL ---
    
    /**
     * Reproduce música en Spotify
     * @param {Object} options - Opciones de reproducción
     * @param {string} [options.uri] - URI de Spotify para reproducir
     */
    play: (options) => playMutation.mutate(options),
    
    /**
     * Pausa la reproducción actual en Spotify
     */
    pause: () => pauseMutation.mutate(),
    
    /**
     * Salta a la siguiente canción en la cola de reproducción
     */
    next: () => nextMutation.mutate(),
    
    /**
     * Vuelve a la canción anterior en la cola de reproducción
     */
    previous: () => previousMutation.mutate(),
    
    /**
     * Continua la reproducción (alias de play)
     * Útil para botones "resume" o "play"
     */
    resume: () => playMutation.mutate(),
    
    /**
     * Ajusta el volumen de Spotify
     * @param {number} volume - Volumen entre 0 y 100
     */
    setVolume: (volume) => volumeMutation.mutate({ volume }),
  };
};