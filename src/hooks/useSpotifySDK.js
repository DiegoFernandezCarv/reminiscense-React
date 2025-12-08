import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { spotifyService } from '../api/spotify';
import toast from 'react-hot-toast';
import { usePlayerStore } from '../store/playerStore';
import { useAuthStore } from '../store/authStore';

/**
 * Hook personalizado useSpotifySDK - Inicializa y gestiona el Spotify Web Playback SDK con reproducción automática
 * 
 * Características principales:
 * - Carga dinámica del script SDK de Spotify
 * - Sistema híbrido de detección de fin de canción con auto-next
 * - Gestión completa del ciclo de vida del reproductor
 * - Integración con sistema de autenticación propia
 * - Transferencia automática de reproducción
 * - Sincronización con store global de reproducción
 * - Manejo robusto de errores y estados
 * - Limpieza automática al desmontar
 * 
 * @hook
 * @returns {Object} Estado y control del SDK de Spotify
 * @property {boolean} isReady - Indica si el SDK está listo y conectado
 * @property {string|null} error - Mensaje de error (null si no hay error)
 * @property {Spotify.Player|null} player - Instancia del reproductor de Spotify
 * 
 * @example
 * // Uso básico en un componente
 * const { isReady, error, player } = useSpotifySDK();
 * 
 * useEffect(() => {
 *   if (isReady) {
 *     // SDK listo para usar
 *   }
 *   if (error) {
 *     // Manejar error de inicialización
 *   }
 * }, [isReady, error]);
 * 
 * @dependencies
 * - Spotify Web Playback SDK (cargado dinámicamente)
 * - API de axios para obtener tokens OAuth
 * - Spotify Service para transferencia de reproducción
 * - Store global de reproductor (Zustand)
 * - Store global de autenticación (Zustand)
 * - React Hot Toast para notificaciones
 * 
 * @flow
 * 1. Validación de precondiciones (auth, vinculación)
 * 2. Carga dinámica del script SDK
 * 3. Inicialización del reproductor
 * 4. Configuración de listeners de eventos
 * 5. Sistema híbrido de auto-next
 * 6. Conexión del reproductor
 * 7. Transferencia automática de reproducción
 * 8. Limpieza al desmontar
 * 
 * @requirements
 * - Usuario autenticado en la aplicación
 * - Cuenta de Spotify vinculada
 * - Spotify Premium (requerido por el SDK)
 * - Conexión a internet estable
 */
const useSpotifySDK = () => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(false);
  const playerRef = useRef(null);
  const initAttempted = useRef(false);
  const previousTrackUriRef = useRef(null);
  const autoNextTriggeredRef = useRef(false);
  const previousPositionRef = useRef(0);

  const setDeviceId = usePlayerStore(state => state.setDeviceId);
  const setPlayingState = usePlayerStore(state => state.setPlayingState);
  const playNext = usePlayerStore(state => state.playNext);
  const setCurrentTrack = usePlayerStore(state => state.setCurrentTrack);
  
  // Obtener estado de autenticación
  const { isAuthenticated, user, isLoading } = useAuthStore();

  useEffect(() => {
    // ========== VALIDACIÓN PREVIA ==========
    if (isLoading) return;
    if (!isAuthenticated) return;
    if (!user?.spotify_linked) return;
    if (initAttempted.current) return;
    
    initAttempted.current = true;

    // ========== CARGAR SCRIPT DEL SDK ==========
    if (!document.getElementById('spotify-player-script')) {
      const script = document.createElement("script");
      script.id = 'spotify-player-script';
      script.src = "https://sdk.scdn.co/spotify-player.js";
      script.async = true;
      
      script.onerror = () => {
        setError('Error al cargar el reproductor de Spotify');
        initAttempted.current = false;
      };
      
      document.body.appendChild(script);
    }

    // ========== CONFIGURAR SDK ==========
    window.onSpotifyWebPlaybackSDKReady = () => {
      console.log('🎵 Spotify Web Playback SDK listo');
      
      const newPlayer = new window.Spotify.Player({
        name: 'Reminiscence Web Player',
        getOAuthToken: async (cb) => {
          try {
            const response = await api.get('/api/spotify/auth/token/');
            
            if (!response.data?.token) {
              setError('No se pudo obtener token de Spotify');
              return;
            }
            
            cb(response.data.token);
            
          } catch (error) {
            if (error.response?.status === 401) {
              setError('Spotify no vinculado. Por favor vincula tu cuenta.');
              toast.error('Por favor vincula tu cuenta de Spotify');
            } else {
              setError('Error al conectar con Spotify');
            }
          }
        },
        volume: 0.5
      });

      playerRef.current = newPlayer;

      // ========== EVENTOS DEL PLAYER ==========
      
      // Evento: Dispositivo listo
      newPlayer.addListener('ready', ({ device_id }) => {
        console.log('✅ Dispositivo Spotify listo:', device_id);
        
        setDeviceId(device_id);
        setIsReady(true);
        setError(null);

        // Transferir reproducción con retraso
        setTimeout(async () => {
          try {
            console.log('📡 Transfiriendo reproducción al dispositivo...');
            await spotifyService.transferPlayback(device_id, false);
            console.log('✅ Reproducción transferida exitosamente');
            toast.success('Reproductor Spotify conectado');
          } catch (error) {
            console.warn('⚠️ Error en transferencia automática:', error.response?.data || error.message);
          }
        }, 1500);
      });

      // Evento: Dispositivo desconectado
      newPlayer.addListener('not_ready', ({ device_id }) => {
        console.log('❌ Dispositivo desconectado:', device_id);
        setIsReady(false);
        setDeviceId(null);
      });
      newPlayer.addListener('player_state_changed', (state) => {
        if (!state) {
          console.log('⚠️ Estado nulo recibido');
          return;
        }

        const currentTrack = state.track_window?.current_track;
        const currentUri = currentTrack?.uri;
        const position = state.position;
        const duration = state.duration;
        const paused = state.paused;
        const previousPosition = previousPositionRef.current;
        const trackChanged = previousTrackUriRef.current && previousTrackUriRef.current !== currentUri;
        const hasHistory = state.track_window?.previous_tracks?.length > 0;
        const isValidTrack = duration > 0;
  
        const isNearEnd = !paused && position > 0 && (duration - position) <= 2000 && (duration - position) > 0;
        
        const pausedAtStart = paused && position === 0 && previousPosition > 0;
        
        // Ejecutar auto-next si se cumple CUALQUIERA de las dos condiciones
        if (hasHistory && isValidTrack && !autoNextTriggeredRef.current) {
          if (isNearEnd) {
            console.log('🎵 CANCIÓN CASI TERMINA (2 segundos restantes) - Preparando siguiente...');
            
            autoNextTriggeredRef.current = true;
            
            setTimeout(() => {
              playNext();
              
              setTimeout(() => {
                autoNextTriggeredRef.current = false;
              }, 3000);
            }, 100);
          } 
          else if (pausedAtStart) {
            
            autoNextTriggeredRef.current = true;
            
            setTimeout(() => {
              playNext();
              
              setTimeout(() => {
                autoNextTriggeredRef.current = false;
              }, 3000);
            }, 100);
          }
        }

        // Si el track cambió, resetear el flag
        if (trackChanged) {
          autoNextTriggeredRef.current = false;
          previousPositionRef.current = 0;
        } else {
          previousPositionRef.current = position;
        }

        // Actualizar estado de reproducción en el store
        setPlayingState(!paused);

        // Actualizar track actual en el store
        if (currentTrack) {
          setCurrentTrack({
            id: currentTrack.id,
            title: currentTrack.name,
            artist: currentTrack.artists?.[0]?.name || 'Artista Desconocido',
            image: currentTrack.album?.images?.[0]?.url || '/default-track.jpg',
            uri: currentTrack.uri
          });
        }

        // Guardar URI actual para comparación
        previousTrackUriRef.current = currentUri;
      });

      // ========== MANEJO DE ERRORES ==========
      
      newPlayer.addListener('initialization_error', ({ message }) => {
        console.error('❌ Error de inicialización:', message);
        setError('Error al inicializar el reproductor');
        setIsReady(false);
      });

      newPlayer.addListener('authentication_error', ({ message }) => {
        console.error('❌ Error de autenticación:', message);
        setError('Error de autenticación con Spotify');
        toast.error('Error de autenticación con Spotify');
        setIsReady(false);
      });

      newPlayer.addListener('account_error', ({ message }) => {
        console.error('❌ Error de cuenta:', message);
        
        if (message.includes('premium')) {
          setError('Se requiere Spotify Premium');
          toast.error('Se requiere cuenta Spotify Premium para usar el reproductor');
        } else {
          setError('Error con tu cuenta de Spotify');
        }
        
        setIsReady(false);
      });

      newPlayer.addListener('playback_error', ({ message }) => {
        console.error('❌ Error de reproducción:', message);
      });

      // Conectar el reproductor
      console.log('🔌 Conectando reproductor...');
      newPlayer.connect().then(success => {
        if (success) {
          console.log('✅ Reproductor conectado exitosamente');
        } else {
          console.error('❌ Falló la conexión del reproductor');
          setError('No se pudo conectar el reproductor');
        }
      });
    };

    // ========== CLEANUP ==========
    return () => {
      if (playerRef.current) {
        console.log('🔌 Desconectando reproductor...');
        playerRef.current.disconnect();
        playerRef.current = null;
      }
      initAttempted.current = false;
      previousTrackUriRef.current = null;
      autoNextTriggeredRef.current = false;
      previousPositionRef.current = 0;
    };
  }, [isAuthenticated, user?.spotify_linked, isLoading, setDeviceId, setPlayingState, playNext, setCurrentTrack]);

  return { 
    isReady, 
    error,
    player: playerRef.current 
  };
};

export default useSpotifySDK;