import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import { authService } from '../api/auth';
import { spotifyService } from '../api/spotify';

/**
 * ============================================================================
 * AUTH STORE - Gestión Centralizada de Autenticación
 * ============================================================================
 * 
 * Store principal para manejo de autenticación, sesión de usuario y perfil.
 * Utiliza Zustand con persistencia en localStorage para mantener la sesión.
 * 
 * FUNCIONALIDADES PRINCIPALES:
 * - Autenticación (login, register, logout, checkAuth)
 * - Gestión de perfil (actualizar datos, cambiar contraseña)
 * - Integración con Spotify (vincular, desvincular, obtener perfil)
 * - Gestión de tokens JWT (access y refresh)
 * - Manejo robusto de errores con recuperación automática
 * 
 * @module authStore
 */

export const useAuthStore = create(
  persist(
    (set, get) => ({
      // ========== ESTADO ==========
      
      /** Usuario autenticado actual */
      user: null,
      
      /** Token de acceso JWT */
      token: null,
      
      /** Estado de autenticación */
      isAuthenticated: false,
      
      /** Indicador de carga para operaciones async */
      isLoading: false,
      
      /** Perfil completo de Spotify del usuario (si está vinculado) */
      spotifyProfile: null,

      // ========== AUTENTICACIÓN ==========

      /**
       * Inicia sesión con credenciales de usuario
       * 
       * @param {Object} credentials - Credenciales de acceso
       * @param {string} credentials.email - Email del usuario
       * @param {string} credentials.password - Contraseña
       * @returns {Promise<Object>} Datos del usuario autenticado
       * @throws {Error} Si las credenciales son inválidas o hay error de red
       * 
       * @example
       * try {
       *   await login({ email: 'user@example.com', password: 'pass123' });
       * } catch (error) {
       *   console.error('Login failed:', error.message);
       * }
       */
      login: async (credentials) => {
        set({ isLoading: true });
        try {
          // Llamada al servicio de autenticación
          const data = await authService.login(credentials);
          
          // Extraer tokens (soporta múltiples formatos de respuesta)
          const access = data.access || data.tokens?.access;
          const refresh = data.refresh || data.tokens?.refresh;
          
          if (!access || !refresh) {
            throw new Error('Tokens no recibidos del servidor');
          }
          
          // Guardar tokens en localStorage
          localStorage.setItem('access_token', access);
          localStorage.setItem('refresh_token', refresh);
          
          // Obtener datos completos del usuario
          const user = await authService.getCurrentUser();
          
          // Actualizar estado
          set({ 
            user, 
            token: access,
            isAuthenticated: true, 
            isLoading: false 
          });
          
          // Cargar perfil de Spotify si está vinculado
          if (user?.spotify_linked) {
            get().fetchSpotifyProfile();
          }
          
          return user;
        } catch (error) {
          set({ isLoading: false });
          console.error('Error en login:', error);
          throw new Error(
            error.response?.data?.message || 
            error.response?.data?.detail ||
            'Error al iniciar sesión'
          );
        }
      },

      /**
       * Registra un nuevo usuario en el sistema
       * 
       * @param {Object} userData - Datos del nuevo usuario
       * @param {string} userData.email - Email
       * @param {string} userData.username - Nombre de usuario
       * @param {string} userData.password - Contraseña
       * @param {string} userData.password2 - Confirmación de contraseña
       * @returns {Promise<Object>} Usuario registrado
       * @throws {Error} Si los datos son inválidos o el usuario ya existe
       */
      register: async (userData) => {
        set({ isLoading: true });
        try {
          const data = await authService.register(userData);
          
          // Extraer tokens (soporta múltiples formatos)
          const access = data.tokens?.access || data.access;
          const refresh = data.tokens?.refresh || data.refresh;
          
          if (!access || !refresh) {
            throw new Error('Tokens no recibidos tras el registro');
          }
          
          localStorage.setItem('access_token', access);
          localStorage.setItem('refresh_token', refresh);
          
          set({ 
            user: data.user, 
            token: access,
            isAuthenticated: true, 
            isLoading: false 
          });
          
          return data.user;
        } catch (error) {
          set({ isLoading: false });
          console.error('Error en registro:', error);
          throw new Error(
            error.response?.data?.message || 
            error.response?.data?.detail ||
            'Error al registrar usuario'
          );
        }
      },

      /**
       * Cierra la sesión del usuario actual
       * Limpia tokens, estado y datos de Spotify
       */
      logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        set({ 
          user: null,
          token: null,
          isAuthenticated: false, 
          isLoading: false,
          spotifyProfile: null 
        });
      },

      /**
       * Verifica y restaura la sesión del usuario
       * Intenta renovar el token si ha expirado
       * 
       * @returns {Promise<boolean>} true si la sesión es válida
       * 
       * FLUJO:
       * 1. Busca token en localStorage
       * 2. Intenta obtener datos del usuario
       * 3. Si falla, intenta refrescar el token
       * 4. Si todo falla, limpia la sesión
       */
      checkAuth: async () => {
        const token = localStorage.getItem('access_token');
        
        if (!token) {
          set({ 
            user: null, 
            token: null,
            isAuthenticated: false, 
            isLoading: false, 
            spotifyProfile: null 
          });
          return false;
        }

        try {
          // Intentar obtener usuario con token actual
          const user = await authService.getCurrentUser();
          
          set({ 
            user, 
            token,
            isAuthenticated: true, 
            isLoading: false 
          });
          
          // Cargar perfil de Spotify si está vinculado
          if (user?.spotify_linked) {
            get().fetchSpotifyProfile();
          }
          
          return true;
        } catch (error) {
          // Token expirado o inválido - intentar refresh
          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (!refreshToken) {
              throw new Error('No hay refresh token disponible');
            }
            
            // Refrescar token
            const refreshResponse = await authService.refreshToken(refreshToken);
            const newAccessToken = refreshResponse.access;
            
            if (!newAccessToken) {
              throw new Error('No se recibió nuevo token de acceso');
            }
            
            localStorage.setItem('access_token', newAccessToken);
            
            // Obtener usuario con nuevo token
            const user = await authService.getCurrentUser();
            
            set({
              user,
              token: newAccessToken,
              isAuthenticated: true,
              isLoading: false
            });
            
            if (user?.spotify_linked) {
              get().fetchSpotifyProfile();
            }
            
            return true;
          } catch (refreshError) {
            // Refresh también falló - limpiar sesión
            console.error('Error al renovar token:', refreshError);
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            set({ 
              user: null,
              token: null,
              isAuthenticated: false, 
              isLoading: false,
              spotifyProfile: null 
            });
            return false;
          }
        }
      },

      // ========== GESTIÓN DE PERFIL ==========

      /**
       * Actualiza los datos del perfil del usuario
       * 
       * @param {Object} userData - Datos a actualizar
       * @param {string} [userData.username] - Nuevo nombre de usuario
       * @param {string} [userData.email] - Nuevo email
       * @param {string} [userData.bio] - Biografía
       * @param {string} [userData.avatar] - URL del avatar
       * @returns {Promise<Object>} Usuario actualizado
       * @throws {Error} Si la actualización falla
       */
      updateProfile: async (userData) => {
        set({ isLoading: true });
        try {
          const updatedUser = await authService.updateProfile(userData);
          
          set((state) => ({ 
            user: { ...state.user, ...updatedUser },
            isLoading: false 
          }));
          
          return updatedUser;
        } catch (error) {
          set({ isLoading: false });
          console.error('Error al actualizar perfil:', error);
          throw new Error(
            error.response?.data?.message || 
            'Error al actualizar perfil'
          );
        }
      },

      /**
       * Cambia la contraseña del usuario
       * 
       * @param {Object} passwordData - Datos de contraseña
       * @param {string} passwordData.old_password - Contraseña actual
       * @param {string} passwordData.new_password - Nueva contraseña
       * @param {string} passwordData.new_password2 - Confirmación
       * @throws {Error} Si la contraseña actual es incorrecta
       */
      changePassword: async (passwordData) => {
        set({ isLoading: true });
        try {
          await authService.changePassword(passwordData);
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          console.error('Error al cambiar contraseña:', error);
          throw new Error(
            error.response?.data?.message || 
            'Error al cambiar contraseña'
          );
        }
      },

      // ========== INTEGRACIÓN SPOTIFY ==========

      /**
       * Obtiene el perfil completo del usuario de Spotify
       * Incluye: display_name, images (foto), product (tipo de cuenta)
       * 
       * @returns {Promise<Object|null>} Perfil de Spotify o null si falla
       * 
       * @example
       * const profile = await fetchSpotifyProfile();
       * console.log(profile.display_name); // "John Doe"
       * console.log(profile.images[0].url); // URL de foto de perfil
       */
      fetchSpotifyProfile: async () => {
        try {
          const data = await spotifyService.getUserProfile();
          set({ spotifyProfile: data });
          return data;
        } catch (error) {
          console.error('Error al obtener perfil de Spotify:', error);
          set({ spotifyProfile: null });
          return null;
        }
      },

      /**
       * Inicia el flujo de vinculación con Spotify
       * Obtiene la URL de autorización y redirige automáticamente
       */
      linkSpotify: async () => {
        try {
          const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
          
          // Obtener URL de autorización del backend
          const response = await axios.get(`${API_URL}/api/spotify/auth/url/`);
          
          if (response.data?.auth_url) {
            // Redirigir automáticamente a la URL de Spotify
            window.location.href = response.data.auth_url;
          } else {
            throw new Error('No se recibió URL de autorización');
          }
        } catch (error) {
          console.error('Error obteniendo URL de Spotify:', error);
          throw new Error('Error al iniciar sesión con Spotify');
        }
      },

      /**
       * Desvincula la cuenta de Spotify del usuario
       * Elimina tokens y perfil de Spotify
       * 
       * @throws {Error} Si la desvinculación falla
       */
      unlinkSpotify: async () => {
        set({ isLoading: true });
        try {
          await authService.unlinkSpotify();
          
          // Actualizar usuario y limpiar perfil de Spotify
          const user = await authService.getCurrentUser();
          set({ 
            user, 
            isLoading: false,
            spotifyProfile: null 
          });
        } catch (error) {
          set({ isLoading: false });
          console.error('Error al desvincular Spotify:', error);
          throw new Error(
            error.response?.data?.message || 
            'Error al desvincular Spotify'
          );
        }
      },

      // ========== ELIMINACIÓN DE CUENTA ==========

      /**
       * Elimina permanentemente la cuenta del usuario
       * ADVERTENCIA: Esta acción es irreversible
       * 
       * @param {string} password - Contraseña para confirmar eliminación
       * @throws {Error} Si la contraseña es incorrecta o falla la eliminación
       */
      deleteAccount: async (password) => {
        set({ isLoading: true });
        try {
          await authService.deleteAccount(password);
          
          // Limpiar completamente la sesión
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          set({ 
            user: null,
            token: null,
            isAuthenticated: false, 
            isLoading: false,
            spotifyProfile: null 
          });
        } catch (error) {
          set({ isLoading: false });
          console.error('Error al eliminar cuenta:', error);
          throw new Error(
            error.response?.data?.message || 
            'Error al eliminar cuenta'
          );
        }
      },

      // ========== UTILIDADES ==========

      /**
       * Actualiza manualmente datos del usuario en el estado
       * Útil para actualizaciones optimistas o parciales
       * 
       * @param {Object} userData - Datos a fusionar con el usuario actual
       */
      updateUser: (userData) => {
        set((state) => ({
          user: { ...state.user, ...userData }
        }));
      },

      /**
       * Establece el estado de carga manualmente
       * 
       * @param {boolean} loading - Estado de carga
       */
      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      /**
       * Setter manual para usuario (legacy support)
       * 
       * @param {Object} user - Objeto de usuario completo
       * @deprecated Usar updateUser() para actualizaciones parciales
       */
      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
      },
    }),
    {
      // Configuración de persistencia
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        spotifyProfile: state.spotifyProfile
      })
    }
  )
);

/**
 * ============================================================================
 * NOTAS DE USO
 * ============================================================================
 * 
 * INICIALIZACIÓN:
 * Llamar checkAuth() al montar la aplicación para restaurar la sesión
 * 
 * MANEJO DE ERRORES:
 * Todas las funciones async lanzan errores con mensajes descriptivos
 * Usar try-catch en componentes para manejar errores de UI
 * 
 * PERSISTENCIA:
 * El estado se persiste automáticamente en localStorage
 * Se restaura al recargar la página
 * 
 * SPOTIFY:
 * - linkSpotify() redirige a OAuth de Spotify
 * - fetchSpotifyProfile() obtiene datos del perfil
 * - unlinkSpotify() desvincula la cuenta
 * 
 * SEGURIDAD:
 * - Tokens en localStorage (considera httpOnly cookies para producción)
 * - Refresh automático de tokens expirados
 * - Limpieza completa en logout/error
 */