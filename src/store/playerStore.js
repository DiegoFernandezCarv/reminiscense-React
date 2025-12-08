import { create } from 'zustand';
import { spotifyService } from '../api/spotify';
import toast from 'react-hot-toast';

export const usePlayerStore = create((set, get) => ({
  // --- ESTADO ---
  deviceId: null,
  isPlaying: false,
  currentTrack: null,
  
  queue: [],
  originalQueue: [],
  currentIndex: 0,
  
  isShuffled: false,
  repeatMode: 0, // 0: Off, 1: Context (All), 2: Track (One)

  // --- CONFIGURACIÓN ---
  setDeviceId: (id) => set({ deviceId: id }),
  setPlayingState: (state) => set({ isPlaying: state }),
  setCurrentTrack: (track) => set({ currentTrack: track }),

  // --- REPRODUCCIÓN ---
  startPlayback: async (tracks, startIndex = 0) => {
    const { deviceId, isShuffled } = get();
    if (!deviceId) return toast.error("Reproductor no listo");

    let newQueue = [...tracks];
    
    // Si hay aleatorio, mezclar respetando la canción inicial
    if (isShuffled) {
      const firstTrack = newQueue[startIndex];
      const rest = newQueue.filter((_, i) => i !== startIndex);
      // Fisher-Yates shuffle
      for (let i = rest.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rest[i], rest[j]] = [rest[j], rest[i]];
      }
      newQueue = [firstTrack, ...rest];
      startIndex = 0;
    }

    set({
      originalQueue: tracks,
      queue: newQueue,
      currentIndex: startIndex,
      currentTrack: newQueue[startIndex],
      isPlaying: true
    });

    const uri = newQueue[startIndex].uri || newQueue[startIndex].spotify_uri;
    try {
      await spotifyService.play({ uris: [uri], device_id: deviceId });
    } catch (error) {
      console.error("Error al reproducir:", error);
    }
  },

  // --- LOGICA DE SIGUIENTE CON REPETICIÓN ---
  playNext: async () => {
    const { queue, currentIndex, deviceId, repeatMode } = get();
    if (!deviceId || queue.length === 0) return;

    let nextIndex = currentIndex + 1;

    // Lógica de Repetición
    if (repeatMode === 2) {
      // Repetir CANCIÓN (Track)
      nextIndex = currentIndex; // Se queda en el mismo índice
    } else if (nextIndex >= queue.length) {
      // Llegó al final
      if (repeatMode === 1) {
        // Repetir TODO (Context)
        nextIndex = 0; // Vuelve al inicio
      } else {
        // Repetición apagada: Detener
        set({ isPlaying: false });
        toast("Fin de la lista");
        return;
      }
    }

    const nextTrack = queue[nextIndex];
    set({ currentIndex: nextIndex, currentTrack: nextTrack });

    const uri = nextTrack.uri || nextTrack.spotify_uri;
    
    // Si es la misma canción (repeat one), usamos seek(0) para reiniciarla rápido
    if (repeatMode === 2 && nextIndex === currentIndex) {
       await spotifyService.seek(0, deviceId);
    } else {
       await spotifyService.play({ uris: [uri], device_id: deviceId });
    }
  },

  playPrevious: async () => {
    const { queue, currentIndex, deviceId } = get();
    if (!deviceId) return;

    const prevIndex = currentIndex - 1;

    if (prevIndex >= 0) {
      const prevTrack = queue[prevIndex];
      set({ currentIndex: prevIndex, currentTrack: prevTrack });
      const uri = prevTrack.uri || prevTrack.spotify_uri;
      await spotifyService.play({ uris: [uri], device_id: deviceId });
    } else {
      await spotifyService.seek(0, deviceId); 
    }
  },

  // --- CONTROLES DE MODO ---
  toggleShuffle: () => {
    const { isShuffled, originalQueue, currentTrack } = get();
    const newShuffleState = !isShuffled;

    let newQueue = [];
    let newIndex = 0;

    if (newShuffleState) {
      // Activar Shuffle: Mezclar el resto
      const tracksToShuffle = [...originalQueue].filter(t => t.id !== currentTrack.id);
      for (let i = tracksToShuffle.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tracksToShuffle[i], tracksToShuffle[j]] = [tracksToShuffle[j], tracksToShuffle[i]];
      }
      newQueue = [currentTrack, ...tracksToShuffle];
      newIndex = 0;
    } else {
      // Desactivar: Restaurar orden original
      newQueue = [...originalQueue];
      newIndex = newQueue.findIndex(t => t.id === currentTrack.id);
    }

    set({ isShuffled: newShuffleState, queue: newQueue, currentIndex: newIndex });
    toast.success(newShuffleState ? "Aleatorio activado" : "Aleatorio desactivado");
  },

  toggleRepeat: () => {
    const { repeatMode } = get();
    // Ciclo: 0 (Off) -> 1 (All) -> 2 (One) -> 0
    const newMode = (repeatMode + 1) % 3;
    set({ repeatMode: newMode });
    
    const messages = ["Repetición desactivada", "Repetir lista", "Repetir canción"];
    toast.success(messages[newMode]);
  }
}));