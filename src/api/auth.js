import api from './axios';

export const authService = {
  /**
   * Registra un nuevo usuario en el sistema
   * @param {Object} userData - Datos del usuario a registrar
   * @returns {Promise<Object>} Datos del usuario registrado
   * @endpoint POST /api/users/
   */
  register: async (userData) => {
    const response = await api.post('/api/users/', userData);
    return response.data;
  },

  /**
   * Inicia sesión de usuario con credenciales
   * @param {Object} credentials - Credenciales de acceso (email/username y password)
   * @returns {Promise<Object>} Tokens de autenticación (access y refresh)
   * @endpoint POST /api/auth/login/
   */
  login: async (credentials) => {
    const response = await api.post('/api/auth/login/', credentials);
    return response.data;
  },

  /**
   * Renueva el token de acceso usando el refresh token
   * @param {string} refreshToken - Refresh token actual
   * @returns {Promise<Object>} Nuevos tokens de autenticación
   * @endpoint POST /api/auth/refresh/
   */
  refreshToken: async (refreshToken) => {
    const response = await api.post('/api/auth/refresh/', {
      refresh: refreshToken,
    });
    return response.data;
  },

  /**
   * Obtiene la información del usuario actualmente autenticado
   * @returns {Promise<Object>} Datos del perfil del usuario
   * @endpoint GET /api/users/me/
   */
  getCurrentUser: async () => {
    const response = await api.get('/api/users/me/');
    return response.data;
  },

  /**
   * Actualiza el perfil del usuario
   * @param {Object} userData - Datos actualizados del perfil
   * @returns {Promise<Object>} Perfil actualizado
   * @endpoint PUT /api/users/update_profile/
   */
  updateProfile: async (userData) => {
    const response = await api.put('/api/users/update_profile/', userData);
    return response.data;
  },

  /**
   * Cambia la contraseña del usuario
   * @param {Object} passwordData - Datos para cambio de contraseña
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/users/change_password/
   */
  changePassword: async (passwordData) => {
    const response = await api.post('/api/users/change_password/', passwordData);
    return response.data;
  },

  /**
   * Solicita el envío de un correo para restablecer la contraseña
   * @param {string} email - Correo electrónico del usuario
   * @returns {Promise<Object>} Resultado de la solicitud
   * @endpoint POST /api/users/password_reset/
   */
  requestPasswordReset: async (email) => {
    const response = await api.post('/api/users/password_reset/', { email });
    return response.data;
  },

  /**
   * Confirma el restablecimiento de contraseña con token
   * @param {Object} data - Datos para confirmar el restablecimiento
   * @param {string} data.uid - Identificador del usuario
   * @param {string} data.token - Token de restablecimiento
   * @param {string} data.new_password - Nueva contraseña
   * @param {string} data.re_new_password - Confirmación de nueva contraseña
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/users/password_reset/confirm/
   */
  confirmPasswordReset: async (data) => {
    const response = await api.post('/api/users/password_reset/confirm/', data);
    return response.data;
  },

  /**
   * Elimina la cuenta del usuario actual
   * @param {string} password - Contraseña actual para confirmar eliminación
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint DELETE /api/users/delete_account/
   */
  deleteAccount: async (password) => {
    const response = await api.delete('/api/users/delete_account/', {
      data: { password },
    });
    return response.data;
  },

  /**
   * Desvincula la cuenta de Spotify del usuario
   * @returns {Promise<Object>} Resultado de la desvinculación
   * @endpoint POST /api/users/unlink_spotify/
   */
  unlinkSpotify: async () => {
    const response = await api.post('/api/users/unlink_spotify/');
    return response.data;
  },
};