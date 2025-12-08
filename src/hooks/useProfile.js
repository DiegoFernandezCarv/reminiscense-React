import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export const useProfile = () => {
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

  // Estados locales para los formularios
  const [profileData, setProfileData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: ''
  });

  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: ''
  });

  const [localSpotifyProfile, setLocalSpotifyProfile] = useState(null);

  // Cargar datos del usuario al montar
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

  // Cargar perfil de Spotify cuando el usuario está vinculado
  useEffect(() => {
    const loadSpotifyProfile = async () => {
      if (user?.spotify_linked) {
        try {
          if (spotifyProfile) {
            setLocalSpotifyProfile(spotifyProfile);
          } else {
            const profile = await fetchSpotifyProfile();
            setLocalSpotifyProfile(profile);
          }
        } catch (error) {
          console.error('Error loading Spotify profile:', error);
        }
      } else {
        setLocalSpotifyProfile(null);
      }
    };

    loadSpotifyProfile();
  }, [user?.spotify_linked, spotifyProfile, fetchSpotifyProfile]);

  // --- HANDLERS ---

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileData);
      toast.success('Perfil actualizado correctamente');
      if (checkAuth) await checkAuth(); 
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Error al actualizar perfil');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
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
      setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.detail || error.response?.data?.old_password?.[0] || 'Error al cambiar contraseña';
      toast.error(msg);
    }
  };

  const handleSpotifyAction = async () => {
    if (user?.spotify_linked) {
      if (!window.confirm('¿Seguro que quieres desvincular Spotify?')) return;
      
      try {
        await unlinkSpotify(); 
        toast.success('Spotify desvinculado');
        if (checkAuth) await checkAuth(); 
      } catch (error) {
        console.error(error);
        toast.error('Error al desvincular cuenta');
      }
    } else {
      console.log('Intentando VINCULAR Spotify');
      try {
        const { spotifyService } = await import('../api/spotify');
        const data = await spotifyService.getAuthUrl();
        
        if (data.auth_url) {
          window.location.href = data.auth_url;
        }
      } catch (error) {
        console.error('Error al conectar:', error);
        toast.error('Error al conectar con el servidor');
      }
    }
  };

  const handleDeleteAccount = async () => {
    const password = prompt("Para confirmar, escribe tu contraseña actual:");
    if (!password) return;

    try {
      await deleteAccount(password);
      toast.success('Cuenta eliminada. Hasta luego.');
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    } catch (error) {
      toast.error('Contraseña incorrecta o error al eliminar');
    }
  };

  return {
    user,
    isLoading,
    profileData,
    setProfileData,
    passwordData,
    setPasswordData,
    handleUpdateProfile,
    handleChangePassword,
    handleSpotifyAction,
    handleDeleteAccount,
    spotifyProfile: localSpotifyProfile,
  };
};