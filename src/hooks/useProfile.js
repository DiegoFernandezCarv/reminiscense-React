import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

/**
 * Hook personalizado useProfile - Gestión completa del perfil de usuario
 * 
 * Características principales:
 * - Gestión de datos del perfil de usuario (lectura y actualización)
 * - Cambio de contraseña con validación de confirmación
 * - Vinculación/desvinculación con Spotify
 * - Carga y sincronización de perfil de Spotify
 * - Eliminación de cuenta con confirmación por contraseña
 * - Integración con store de autenticación para estado global
 * - Manejo de notificaciones con toast
 * 
 * @hook
 * @returns {Object} Objeto con estados y funciones para gestión de perfil
 * @property {Object} user - Datos del usuario actual
 * @property {boolean} isLoading - Estado de carga
 * @property {Object} profileData - Datos del formulario de perfil
 * @property {Function} setProfileData - Setter para profileData
 * @property {Object} passwordData - Datos del formulario de cambio de contraseña
 * @property {Function} setPasswordData - Setter para passwordData
 * @property {Function} handleUpdateProfile - Maneja la actualización del perfil
 * @property {Function} handleChangePassword - Maneja el cambio de contraseña
 * @property {Function} handleSpotifyAction - Maneja vinculación/desvinculación de Spotify
 * @property {Function} handleDeleteAccount - Maneja la eliminación de cuenta
 * @property {Object|null} spotifyProfile - Perfil de Spotify vinculado (si existe)
 * 
 * @example
 * // Uso básico en componente de perfil
 * const {
 *   user,
 *   profileData,
 *   setProfileData,
 *   handleUpdateProfile,
 *   handleSpotifyAction,
 *   spotifyProfile
 * } = useProfile();
 * 
 * @example
 * // Formulario de cambio de contraseña
 * const {
 *   passwordData,
 *   setPasswordData,
 *   handleChangePassword
 * } = useProfile();
 * 
 * @example
 * // Gestionar vinculación con Spotify
 * const {
 *   user,
 *   handleSpotifyAction,
 *   spotifyProfile
 * } = useProfile();
 * 
 * @dependencies
 * - useAuthStore: Store global de autenticación con Zustand
 * - react-hot-toast: Sistema de notificaciones
 * 
 * @lifecycle
 * 1. Carga datos de usuario al montar
 * 2. Carga perfil de Spotify si está vinculado
 * 3. Sincroniza datos cuando cambian dependencias
 * 4. Limpia estados al desmontar
 */
export const useProfile = () => {
  /**
   * Store global de autenticación
   * @property {Object} user - Datos del usuario autenticado
   * @property {boolean} isLoading - Estado de carga del store
   * @property {Function} updateProfile - Actualiza perfil del usuario
   * @property {Function} changePassword - Cambia contraseña del usuario
   * @property {Function} unlinkSpotify - Desvincula cuenta de Spotify
   * @property {Function} checkAuth - Verifica autenticación actual
   * @property {Function} deleteAccount - Elimina cuenta de usuario
   * @property {Object|null} spotifyProfile - Perfil de Spotify (si está vinculado)
   * @property {Function} fetchSpotifyProfile - Obtiene perfil de Spotify
   */
  const { 
    user, 
    isLoading, 
    updateProfile, 
    changePassword, 
    unlinkSpotify, 
    checkAuth,
    deleteAccount,
    spotifyProfile,
    fetchSpotifyProfile
  } = useAuthStore();

  // --- ESTADOS LOCALES ---

  /**
   * @state {Object} profileData - Datos del formulario de perfil
   * @property {string} username - Nombre de usuario
   * @property {string} email - Correo electrónico
   * @property {string} first_name - Nombre(s)
   * @property {string} last_name - Apellido(s)
   */
  const [profileData, setProfileData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: ''
  });

  /**
   * @state {Object} passwordData - Datos del formulario de cambio de contraseña
   * @property {string} old_password - Contraseña actual
   * @property {string} new_password - Nueva contraseña
   * @property {string} confirm_password - Confirmación de nueva contraseña
   */
  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: ''
  });

  /**
   * @state {Object|null} localSpotifyProfile - Copia local del perfil de Spotify
   * Se mantiene separado del store para control local y caché
   */
  const [localSpotifyProfile, setLocalSpotifyProfile] = useState(null);

  // --- EFECTOS ---

  /**
   * Efecto: Carga datos del usuario al montar el componente
   * Sincroniza el estado local con los datos del usuario del store
   * @dependencies [user]
   */
  useEffect(() => {
    if (user) {
      setProfileData({
        username: user.username || '',
        email: user.email || '',
        first_name: user.first_name || '',
        last_name: user.last_name || ''
      });
    }
  }, [user]);

  /**
   * Efecto: Carga perfil de Spotify cuando el usuario está vinculado
   * Prioriza datos cacheados, si no los hay, hace fetch
   * @dependencies [user?.spotify_linked, spotifyProfile, fetchSpotifyProfile]
   */
  useEffect(() => {
    const loadSpotifyProfile = async () => {
      // Solo cargar si el usuario tiene Spotify vinculado
      if (user?.spotify_linked) {
        try {
          // Usar perfil cachead del store si está disponible
          if (spotifyProfile) {
            setLocalSpotifyProfile(spotifyProfile);
          } else {
            // Si no está en cache, hacer fetch
            const profile = await fetchSpotifyProfile();
            setLocalSpotifyProfile(profile);
          }
        } catch (error) {
          console.error('Error loading Spotify profile:', error);
          // Opcional: Mostrar toast de error
        }
      } else {
        // Si no está vinculado, limpiar el estado
        setLocalSpotifyProfile(null);
      }
    };

    loadSpotifyProfile();
  }, [user?.spotify_linked, spotifyProfile, fetchSpotifyProfile]);

  // --- MANEJADORES DE EVENTOS ---

  /**
   * Maneja la actualización del perfil de usuario
   * @param {Event} e - Evento del formulario
   * @async
   */
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileData);
      toast.success('Perfil actualizado correctamente');
      // Revalidar autenticación después de actualizar
      if (checkAuth) await checkAuth(); 
    } catch (error) {
      console.error('Error updating profile:', error);
      // Extraer mensaje de error de la respuesta
      const errorMessage = error.response?.data?.message || 'Error al actualizar perfil';
      toast.error(errorMessage);
    }
  };

  /**
   * Maneja el cambio de contraseña del usuario
   * Incluye validación de coincidencia de contraseñas
   * @param {Event} e - Evento del formulario
   * @async
   */
  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    // Validar que las nuevas contraseñas coincidan
    if (passwordData.new_password !== passwordData.confirm_password) {
      return toast.error('Las nuevas contraseñas no coinciden');
    }
    
    try {
      await changePassword({
        old_password: passwordData.old_password,
        new_password: passwordData.new_password,
        confirm_password: passwordData.confirm_password
      });
      toast.success('Contraseña actualizada');
      // Limpiar formulario después de éxito
      setPasswordData({ 
        old_password: '', 
        new_password: '', 
        confirm_password: '' 
      });
    } catch (error) {
      console.error('Error changing password:', error);
      // Extraer mensaje de error específico
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.old_password?.[0] || 
                          'Error al cambiar contraseña';
      toast.error(errorMessage);
    }
  };

  /**
   * Maneja la vinculación o desvinculación de Spotify
   * - Si está vinculado: Confirma y desvincula
   * - Si no está vinculado: Redirige a autorización de Spotify
   * @async
   */
  const handleSpotifyAction = async () => {
    // Caso: Desvincular Spotify
    if (user?.spotify_linked) {
      if (!window.confirm('¿Seguro que quieres desvincular Spotify?')) return;
      
      try {
        await unlinkSpotify(); 
        toast.success('Spotify desvinculado');
        // Revalidar autenticación después de desvincular
        if (checkAuth) await checkAuth(); 
      } catch (error) {
        console.error('Error unlinking Spotify:', error);
        toast.error('Error al desvincular cuenta');
      }
    } 
    // Caso: Vincular Spotify
    else {
      console.log('Intentando VINCULAR Spotify');
      try {
        // Importación dinámica para reducir bundle inicial
        const { spotifyService } = await import('../api/spotify');
        const data = await spotifyService.getAuthUrl();
        
        if (data.auth_url) {
          // Redirigir a autorización de Spotify
          window.location.href = data.auth_url;
        }
      } catch (error) {
        console.error('Error connecting to Spotify:', error);
        toast.error('Error al conectar con el servidor');
      }
    }
  };

  /**
   * Maneja la eliminación de la cuenta de usuario
   * Solicita confirmación con contraseña actual
   * @async
   */
  const handleDeleteAccount = async () => {
    const password = prompt("Para confirmar, escribe tu contraseña actual:");
    if (!password) return;

    try {
      await deleteAccount(password);
      toast.success('Cuenta eliminada. Hasta luego.');
      // Redirigir a login después de eliminar
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    } catch (error) {
      toast.error('Contraseña incorrecta o error al eliminar');
    }
  };

  // --- RETORNO DEL HOOK ---
  return {
    // Datos del usuario
    user,
    isLoading,
    
    // Formulario de perfil
    profileData,
    setProfileData,
    
    // Formulario de cambio de contraseña
    passwordData,
    setPasswordData,
    
    // Funciones de manejo
    handleUpdateProfile,
    handleChangePassword,
    handleSpotifyAction,
    handleDeleteAccount,
    
    // Perfil de Spotify
    spotifyProfile: localSpotifyProfile,
  };
};