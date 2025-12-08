import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { spotifyService } from '../api/spotify';
import toast from 'react-hot-toast';

// --- HELPER: NORMALIZADOR UNIVERSAL DE PISTAS ---
/**
 * Normaliza cualquier estructura de datos de canción a un formato estándar
 * Compatible con múltiples fuentes: Spotify API, Backend propio, datos de UI
 * 
 * @param {Object} track - Objeto de canción en cualquier formato
 * @returns {Object|null} Canción normalizada o null si no hay datos
 * 
 * @normalization
 * Propiedades normalizadas:
 * - id: Identificador único (prioridades: id → song_id → spotify_id)
 * - title: Título de la canción (title → name → 'Sin título')
 * - artist: Nombre del artista (artista en todas sus variantes)
 * - image: URL de imagen (busca en todas las ubicaciones posibles)
 * - uri: URI de Spotify para reproducción (uri → spotify_uri → construida desde id)
 * - uiImage, uiTitle, uiSubtitle: Propiedades UI para componentes
 * 
 * @example
 * // Normalización de diferentes formatos
 * const spotifyTrack = normalizeTrack({ id: '123', name: 'Song', album: { images: [{url: '...'}] } });
 * const backendTrack = normalizeTrack({ song_id: '456', title: 'Song', album_cover: '...' });
 * const uiTrack = normalizeTrack({ uiTitle: 'Song', uiImage: '...', artist_name: 'Artist' });
 */
const normalizeTrack = (track) => {
  if (!track) return null;

  // Estrategia de búsqueda de imagen: múltiples ubicaciones posibles
  const image = 
    track.uiImage || 
    track.image || 
    track.image_url || 
    track.album?.images?.[0]?.url || 
    track.album_cover || 
    '/default-track.jpg';

  // Estrategia de búsqueda de artista: múltiples nombres de propiedad
  const artist = 
    track.artist || 
    track.artist_name || 
    track.artists?.[0]?.name || 
    track.subtitle || 
    'Artista Desconocido';

  return {
    ...track, // Mantener propiedades originales para compatibilidad
    id: track.id || track.song_id || track.spotify_id,
    title: track.title || track.name || 'Sin título',
    artist: artist,
    image: image,
    // Asegurar URI para reproducción en Spotify
    uri: track.uri || track.spotify_uri || (track.id ? `spotify:track:${track.id}` : null),
    // Propiedades UI normalizadas para componentes como SongCard
    uiImage: image,
    uiTitle: track.title || track.name,
    uiSubtitle: artist
  };
};

/**
 * Store global del reproductor de música (Zustand con persistencia)
 * 
 * Gestiona todo el estado de reproducción, colas, modos y sincronización con Spotify
 * 
 * @store
 * @property {string|null} deviceId - ID del dispositivo Spotify conectado
 * @property {boolean} isPlaying - Estado de reproducción actual
 * @property {Object|null} currentTrack - Canción actualmente en reproducción
 * @property {Array} queue - Cola de reproducción actual (puede estar mezclada)
 * @property {Array} originalQueue - Cola original (para restaurar orden al desactivar shuffle)
 * @property {number} currentIndex - Índice de la canción actual en la cola
 * @property {boolean} isShuffled - Modo aleatorio activado
 * @property {number} repeatMode - Modo repetición (0: off, 1: lista, 2: canción)
 * @property {number} volume - Volumen actual (0-100)
 * 
 * @methods
 * - startPlayback: Inicia reproducción de una lista de canciones
 * - playNext/playPrevious: Navegación entre canciones
 * - toggleShuffle: Activa/desactiva modo aleatorio
 * - toggleRepeat: Cambia modo de repetición
 * - setDeviceId: Establece ID del dispositivo Spotify
 * - setPlayingState: Sincroniza estado de reproducción
 * - setLocalVolume: Cambia volumen local
 * - setCurrentTrack: Actualiza canción actual
 * 
 * @persistence
 * - Almacena en localStorage con clave 'reminiscence-player-storage'
 * - Persiste: queue, originalQueue, currentIndex, currentTrack, isShuffled, repeatMode, volume
 * - No persiste: deviceId (volátil), isPlaying (inicia pausado)
 * 
 * @integration
 * - Spotify Web Playback SDK: Control de hardware
 * - Spotify Service API: Comandos de reproducción
 * - UI Components: SongCard, Player, Queue
 */
export const usePlayerStore = create(
  persist(
    (set, get) => ({
      // --- ESTADO INICIAL ---
      deviceId: null,
      isPlaying: false, // Siempre inicia pausado al recargar
      currentTrack: null,
      
      queue: [],
      originalQueue: [], // Respaldo para restaurar orden original
      currentIndex: 0,
      
      isShuffled: false,
      repeatMode: 0, // 0: off, 1: repeat all, 2: repeat one
      volume: 50, // Valor por defecto 50%

      // --- CONFIGURACIÓN DEL REPRODUCTOR ---
      
      /**
       * Establece el ID del dispositivo Spotify
       * @param {string|null} id - ID del dispositivo
       */
      setDeviceId: (id) => set({ deviceId: id }),
      
      /**
       * Sincroniza el estado de reproducción con el SDK de Spotify
       * @param {boolean} state - true: reproduciendo, false: pausado
       */
      setPlayingState: (state) => set({ isPlaying: state }),
      
      /**
       * Cambia el volumen local (persistente)
       * @param {number} vol - Volumen entre 0 y 100
       */
      setLocalVolume: (vol) => set({ volume: vol }),
      
      /**
       * Actualiza la canción actual (normalizada)
       * @param {Object} track - Canción a establecer como actual
       */
      setCurrentTrack: (track) => set({ currentTrack: normalizeTrack(track) }),

      // --- CONTROL DE REPRODUCCIÓN ---

      /**
       * Inicia reproducción de una lista de canciones
       * Maneja normalización, shuffle inicial y sincronización con Spotify
       * 
       * @param {Array} rawTracks - Lista de canciones (cualquier formato)
       * @param {number} startIndex - Índice de inicio (por defecto: 0)
       * @async
       */
      startPlayback: async (rawTracks, startIndex = 0) => {
        const { deviceId, isShuffled } = get();
        
        // Validación estricta
        if (!rawTracks || rawTracks.length === 0) return toast.error("La lista está vacía");
        
        // 1. NORMALIZAR TODA LA LISTA ANTES DE GUARDAR
        // Esto asegura que la cola siempre tenga imágenes y datos correctos
        const tracks = rawTracks.map(normalizeTrack);

        let newQueue = [...tracks];
        let actualStartIndex = startIndex;

        // Lógica de Shuffle inicial
        if (isShuffled) {
          const firstTrack = newQueue[startIndex];
          const rest = newQueue.filter((_, i) => i !== startIndex);
          // Fisher-Yates shuffle
          for (let i = rest.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [rest[i], rest[j]] = [rest[j], rest[i]];
          }
          newQueue = [firstTrack, ...rest];
          actualStartIndex = 0;
        }

        // Actualizar estado LOCAL inmediatamente (UI Snappy)
        const trackToPlay = newQueue[actualStartIndex];
        
        set({
          originalQueue: tracks,
          queue: newQueue,
          currentIndex: actualStartIndex,
          currentTrack: trackToPlay,
          isPlaying: true
        });

        // Llamada a Spotify
        if (deviceId && trackToPlay?.uri) {
          try {
            await spotifyService.play({ uris: [trackToPlay.uri], device_id: deviceId });
          } catch (error) {
            console.error("Error Spotify:", error);
            // No mostramos toast de error aquí para no saturar, a veces Spotify tarda en despertar
          }
        } else {
            // Si no hay deviceId, el usuario probablemente no ha conectado el SDK aún.
            // La UI mostrará la canción, pero no sonará hasta que conecte.
            console.warn("Reproductor no listo o URI inválida");
        }
      },

      // --- SIGUIENTE CANCIÓN (Lógica Robusta) ---
      playNext: async () => {
        const { queue, currentIndex, deviceId, repeatMode } = get();
        
        if (!queue.length) return;

        let nextIndex = currentIndex + 1;

        // 1. REPEAT ONE (Canción)
        if (repeatMode === 2) {
          if (deviceId) await spotifyService.seek(0, deviceId);
          return; 
        } 
        
        // 2. FIN DE COLA
        if (nextIndex >= queue.length) {
          if (repeatMode === 1) {
            // REPEAT ALL (Contexto): Volver al inicio
            nextIndex = 0;
          } else {
            // FIN REAL: Pausar y salir
            set({ isPlaying: false });
            return;
          }
        }

        const nextTrack = queue[nextIndex];
        
        // Actualizar UI
        set({ 
          currentIndex: nextIndex, 
          currentTrack: nextTrack, 
          isPlaying: true 
        });

        // Llamar a Spotify
        if (deviceId && nextTrack?.uri) {
            try {
                await spotifyService.play({ uris: [nextTrack.uri], device_id: deviceId });
            } catch (e) {
                console.error("Error playNext:", e);
            }
        }
      },

      // --- CANCIÓN ANTERIOR ---
      playPrevious: async () => {
        const { queue, currentIndex, deviceId } = get();
        if (!queue.length) return;

        const prevIndex = currentIndex - 1;

        if (prevIndex >= 0) {
          const prevTrack = queue[prevIndex];
          set({ currentIndex: prevIndex, currentTrack: prevTrack, isPlaying: true });
          
          if (deviceId && prevTrack?.uri) {
             await spotifyService.play({ uris: [prevTrack.uri], device_id: deviceId });
          }
        } else {
          // Si estamos al inicio, reiniciar canción
          if (deviceId) await spotifyService.seek(0, deviceId); 
        }
      },

      // --- MODOS ---
      toggleShuffle: () => {
        const { isShuffled, originalQueue, currentTrack } = get();
        const newShuffleState = !isShuffled;
        
        if (!originalQueue.length) return;

        let newQueue = [];
        let newIndex = 0;

        if (newShuffleState) {
          // Activar
          const tracksToShuffle = [...originalQueue].filter(t => t.id !== currentTrack?.id);
          for (let i = tracksToShuffle.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [tracksToShuffle[i], tracksToShuffle[j]] = [tracksToShuffle[j], tracksToShuffle[i]];
          }
          newQueue = [currentTrack, ...tracksToShuffle].filter(Boolean); // Filter Boolean por seguridad
          newIndex = 0;
        } else {
          // Desactivar
          newQueue = [...originalQueue];
          newIndex = newQueue.findIndex(t => t.id === currentTrack?.id);
          if (newIndex === -1) newIndex = 0; // Fallback
        }

        set({ isShuffled: newShuffleState, queue: newQueue, currentIndex: newIndex });
        toast.success(newShuffleState ? "Aleatorio activado" : "Orden original");
      },

      toggleRepeat: () => {
        const { repeatMode } = get();
        const newMode = (repeatMode + 1) % 3;
        set({ repeatMode: newMode });
        
        const messages = ["No repetir", "Repetir lista", "Repetir canción"];
        toast.success(messages[newMode], { id: 'repeat-toast' });
      }
    }),
    {
      name: 'reminiscence-player-storage', // Nombre en LocalStorage
      storage: createJSONStorage(() => localStorage),
      // PARTIALIZE: Elegimos qué guardar y qué NO guardar
      partialize: (state) => ({
        queue: state.queue,
        originalQueue: state.originalQueue,
        currentIndex: state.currentIndex,
        currentTrack: state.currentTrack,
        isShuffled: state.isShuffled,
        repeatMode: state.repeatMode,
        volume: state.volume,
        // NO guardamos: deviceId (cambia siempre), isPlaying (queremos que inicie pausado)
      }),
    }
  )
);