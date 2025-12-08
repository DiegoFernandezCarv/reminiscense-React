import api from './axios';

/**
 * Servicio para comunicar con los endpoints de Spotify en el backend Django.
 * Actúa como proxy: React → Django → Spotify API.
 * Todos los métodos manejan la autenticación automáticamente a través de los interceptores de Axios.
 */
export const spotifyService = {
  // --- Autenticación y Estado de Conexión ---

  /**
   * Obtiene la URL de autorización de Spotify para redirigir al usuario
   * @returns {Promise<Object>} Objeto con la URL de autorización
   * @endpoint GET /api/spotify/auth/url/
   */
  getAuthUrl: async () => {
    const response = await api.get('/api/spotify/auth/url/');
    return response.data;
  },

  /**
   * Intercambia el código de autorización de Spotify por tokens de acceso
   * @param {string} code - Código de autorización devuelto por Spotify después del login
   * @returns {Promise<Object>} Tokens y datos de autenticación
   * @endpoint POST /api/spotify/auth/callback/
   */
  handleCallback: async (code) => {
    const response = await api.post('/api/spotify/auth/callback/', { code });
    return response.data;
  },

  /**
   * Verifica el estado de vinculación con Spotify del usuario actual
   * @returns {Promise<Object>} Estado de conexión con Spotify
   * @endpoint GET /api/spotify/status/
   */
  getStatus: async () => {
    const response = await api.get('/api/spotify/status/');
    return response.data;
  },

  /**
   * Transfiere la reproducción a un dispositivo específico
   * @param {string} deviceId - ID del dispositivo Spotify de destino
   * @param {boolean} play - Si debe iniciar reproducción automáticamente
   * @returns {Promise<Object>} Resultado de la transferencia
   * @endpoint PUT /api/spotify/player/transfer/
   */
  transferPlayback: async (deviceId, play = false) => {
    const response = await api.put('/api/spotify/player/transfer/', { 
      device_id: deviceId,
      play: play 
    });
    return response.data;
  },

  // --- Perfil de Usuario de Spotify ---

  /**
   * Obtiene el perfil completo del usuario desde Spotify
   * @returns {Promise<Object|null>} Perfil del usuario o null si hay error
   * @property {string} display_name - Nombre de usuario en Spotify
   * @property {string} email - Correo electrónico
   * @property {Array} images - Fotos de perfil
   * @property {string} product - Tipo de cuenta (premium/free)
   * @requires scopes: user-read-private, user-read-email
   * @endpoint GET /api/spotify/me/
   */
  getUserProfile: async () => {
    try {
      const response = await api.get('/api/spotify/me/');
      return response.data;
    } catch (error) {
      console.error('Error fetching Spotify profile:', error);
      return null;
    }
  },

  // --- Control del Reproductor (Player) ---

  /**
   * Obtiene el estado actual de reproducción en Spotify
   * @returns {Promise<Object|null>} Estado de reproducción o null si no hay actividad
   * @property {Object} item - Canción actualmente sonando
   * @property {boolean} is_playing - Si está reproduciéndose
   * @property {number} progress_ms - Progreso actual en milisegundos
   * @endpoint GET /api/spotify/player/current/
   * @note Devuelve 204 No Content si no hay reproducción activa
   */
  getCurrentPlayback: async () => {
    try {
      const response = await api.get('/api/spotify/player/current/');
      if (response.status === 204) return null;
      return response.data;
    } catch (error) {
      return null;
    }
  },

  /**
   * Inicia o reanuda la reproducción en Spotify
   * @param {Object} [options={}] - Opciones de reproducción
   * @param {string} [options.context_uri] - URI de contexto (playlist, album, artista)
   * @param {string[]} [options.uris] - Lista de URIs de canciones específicas
   * @param {string} [options.uri] - URI de un ítem específico
   * @param {string} [options.device_id] - ID del dispositivo destino
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/spotify/player/play/
   * @note context_uri para playlist/album, uris para lista de canciones
   */
  play: async (options = {}) => {
    const response = await api.post('/api/spotify/player/play/', options);
    return response.data;
  },

  /**
   * Pausa la reproducción actual en Spotify
   * @param {string|null} [deviceId=null] - ID específico del dispositivo
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/spotify/player/pause/
   */
  pause: async (deviceId = null) => {
    const response = await api.post('/api/spotify/player/pause/', { 
      device_id: deviceId 
    });
    return response.data;
  },

  /**
   * Salta a la siguiente canción en la cola de reproducción
   * @param {string|null} [deviceId=null] - ID específico del dispositivo
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/spotify/player/next/
   */
  next: async (deviceId = null) => {
    const response = await api.post('/api/spotify/player/next/', { 
      device_id: deviceId 
    });
    return response.data;
  },

  /**
   * Regresa a la canción anterior en la cola de reproducción
   * @param {string|null} [deviceId=null] - ID específico del dispositivo
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/spotify/player/previous/
   */
  previous: async (deviceId = null) => {
    const response = await api.post('/api/spotify/player/previous/', { 
      device_id: deviceId 
    });
    return response.data;
  },

  /**
   * Mueve la barra de progreso a una posición específica
   * @param {number} positionMs - Posición en milisegundos
   * @param {string|null} [deviceId=null] - ID específico del dispositivo
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/spotify/player/seek/
   */
  seek: async (positionMs, deviceId = null) => {
    const response = await api.post('/api/spotify/player/seek/', { 
      position_ms: positionMs, 
      device_id: deviceId 
    });
    return response.data;
  },

  /**
   * Activa o desactiva el modo aleatorio (Shuffle)
   * @param {boolean} state - Estado deseado (true = activado)
   * @param {string|null} [deviceId=null] - ID específico del dispositivo
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/spotify/player/shuffle/
   */
  setShuffle: async (state, deviceId = null) => {
    const response = await api.post('/api/spotify/player/shuffle/', { 
      state, 
      device_id: deviceId 
    });
    return response.data;
  },

  /**
   * Cambia el modo de repetición del reproductor
   * @param {string} state - Modo de repetición: 'off', 'context' (playlist/album), 'track' (canción)
   * @param {string|null} [deviceId=null] - ID específico del dispositivo
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/spotify/player/repeat/
   */
  setRepeat: async (state, deviceId = null) => {
    const response = await api.post('/api/spotify/player/repeat/', { 
      state, 
      device_id: deviceId 
    });
    return response.data;
  },


  /**
   * Cambia el volumen del dispositivo activo
   * @param {number} volume_percent - Entero de 0 a 100
   * @param {string|null} [deviceId=null] - ID del dispositivo
   */
  setVolume: async (volume_percent, deviceId = null) => {
    const response = await api.put('/api/spotify/player/volume/', { 
      volume_percent, 
      device_id: deviceId 
    });
    return response.data;
  }
};