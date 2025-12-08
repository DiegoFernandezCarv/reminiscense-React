import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { spotifyService } from '../api/spotify';
import toast from 'react-hot-toast';
import { usePlayerStore } from '../store/playerStore';
import { useAuthStore } from '../store/authStore';

/**
 * Hook para inicializar y manejar el Spotify Web Playback SDK
 * Solo se ejecuta si el usuario está autenticado y tiene Spotify vinculado
 * 
 * @returns {Object} Estado del SDK
 */
const useSpotifySDK = () => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);
  const playerRef = useRef(null);
  const initAttempted = useRef(false);

  const setDeviceId = usePlayerStore(state => state.setDeviceId);
  const setPlayingState = usePlayerStore(state => state.setPlayingState);
  const playNext = usePlayerStore(state => state.playNext);
  
  // Obtener estado de autenticación
  const { isAuthenticated, user, isLoading } = useAuthStore();

  useEffect(() => {
    // ========== VALIDACIÓN PREVIA ==========
    // Solo inicializar si:
    // 1. No está cargando (checkAuth ya terminó)
    // 2. Usuario está autenticado
    // 3. Usuario tiene Spotify vinculado
    // 4. No se ha intentado inicializar antes
    
    // Esperar a que termine de cargar el estado de autenticación
    if (isLoading) {
      console.log('⏳ useSpotifySDK: Esperando carga de autenticación...');
      return;
    }
    
    if (!isAuthenticated) {
      console.log('❌ useSpotifySDK: Usuario no autenticado');
      return;
    }

    if (!user?.spotify_linked) {
      console.log('❌ useSpotifySDK: Spotify no vinculado');
      return;
    }

    if (initAttempted.current) {
      console.log('⚠️ useSpotifySDK: Ya se intentó inicializar');
      return;
    }

    console.log('✅ useSpotifySDK: Iniciando SDK...');
    initAttempted.current = true;

    // ========== CARGAR SCRIPT DEL SDK ==========
    if (!document.getElementById('spotify-player-script')) {
      const script = document.createElement("script");
      script.id = 'spotify-player-script';
      script.src = "https://sdk.scdn.co/spotify-player.js";
      script.async = true;
      
      script.onerror = () => {
        console.error('❌ Error cargando Spotify SDK');
        setError('Error al cargar el reproductor de Spotify');
        initAttempted.current = false;
      };
      
      document.body.appendChild(script);
      console.log('📥 Script de Spotify SDK cargado');
    }

    // ========== CONFIGURAR SDK ==========
    window.onSpotifyWebPlaybackSDKReady = () => {
      console.log('🎵 Spotify Web Playback SDK listo');
      
      const newPlayer = new window.Spotify.Player({
        name: 'Reminiscence Web Player',
        getOAuthToken: async (cb) => {
          try {
            console.log('🔑 Obteniendo token de Spotify...');
            
            // Llamar al endpoint del backend
            const response = await api.get('/api/spotify/auth/token/');
            
            if (!response.data?.token) {
              console.error('❌ No se recibió token del backend');
              setError('No se pudo obtener token de Spotify');
              return;
            }
            
            console.log('✅ Token de Spotify obtenido');
            cb(response.data.token);
            
          } catch (error) {
            console.error('❌ Error obteniendo token:', error);
            
            // Si es 401, probablemente Spotify no está vinculado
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
        
        // Guardar en el store
        setDeviceId(device_id);
        setIsReady(true);
        setError(null);

        // Transferir reproducción con retraso (para evitar error 400)
        setTimeout(async () => {
          try {
            console.log('📡 Transfiriendo reproducción al dispositivo...');
            await spotifyService.transferPlayback(device_id, false);
            console.log('✅ Reproducción transferida exitosamente');
            toast.success('Reproductor Spotify conectado');
          } catch (error) {
            console.warn('⚠️ Error en transferencia automática:', error.response?.data || error.message);
            // No es crítico si falla, el usuario puede seleccionar manualmente
          }
        }, 1500);
      });

      // Evento: Dispositivo desconectado
      newPlayer.addListener('not_ready', ({ device_id }) => {
        console.log('❌ Dispositivo desconectado:', device_id);
        setIsReady(false);
        setDeviceId(null);
      });

      // Evento: Cambio de estado del reproductor
      newPlayer.addListener('player_state_changed', (state) => {
        if (!state) return;
        
        // Actualizar estado de reproducción en el store
        setPlayingState(!state.paused);
        
        // Detectar fin de canción y reproducir siguiente
        if (
          state.paused && 
          state.position === 0 && 
          state.restrictions.disallow_resuming_reasons &&
          state.restrictions.disallow_resuming_reasons.includes('not_paused')
        ) {
          console.log('⏭️ Canción terminada, reproduciendo siguiente...');
          playNext();
        }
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
        // No mostrar toast, puede ser temporal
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
    };
  }, [isAuthenticated, user?.spotify_linked, isLoading, setDeviceId, setPlayingState, playNext]);

  return { 
    isReady, 
    error,
    player: playerRef.current 
  };
};

export default useSpotifySDK;