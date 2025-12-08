import React from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast'; // <--- IMPORTANTE: Faltaba este import
import { User, Save, Lock, Trash2, AlertTriangle, LogOut } from 'lucide-react';

import MainLayout from '../components/layout/MainLayout';
import { useProfile } from '../hooks/useProfile';

/**
 * Componente Profile (Perfil de Usuario)
 * 
 * Gestiona la visualización y edición de datos del usuario, 
 * cambio de contraseña, vinculación con Spotify y eliminación de cuenta.
 */
const Profile = () => {
  // Hook personalizado que maneja toda la lógica de estado y llamadas a la API
  const { 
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
    spotifyProfile
  } = useProfile();

  const navigate = useNavigate();

  /**
   * Maneja el cierre de sesión del usuario.
   * Limpia el almacenamiento local y redirige al login.
   */
  const handleLogout = () => {
    try {
      // 1. Limpiar tokens y datos del localStorage
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      
      // 2. Mostrar mensaje de éxito
      // Nota: Si esto fallaba antes es porque faltaba el import de 'react-hot-toast'
      toast.success('Sesión cerrada correctamente');
      
      // 3. Redirigir al login
      // Usamos replace: true para que no puedan volver atrás con el botón del navegador
      navigate('/login', { replace: true });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      // Fallback en caso de error: forzar navegación
      window.location.href = '/login';
    }
  };

  // Clase CSS común para inputs para mantener consistencia visual
  const inputClass = "w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors mt-1";

  /**
   * Determina qué imagen de perfil mostrar con la siguiente prioridad:
   * 1. Imagen de Spotify (si está vinculado)
   * 2. Avatar subido localmente
   * 3. Inicial del usuario (Default)
   */
  const getProfileImage = () => {
    if (spotifyProfile?.images && spotifyProfile.images.length > 0) {
      return { url: spotifyProfile.images[0].url, type: 'spotify' };
    }
    if (user?.avatar) {
      return { url: user.avatar, type: 'local' };
    }
    return { url: null, type: 'default' };
  };

  const profileImage = getProfileImage();

  return (
    <MainLayout>
      {/* --- 1. HEADER DEL PERFIL --- */}
      {/* Muestra la foto grande y el nombre principal del usuario */}
      <div className="relative mb-8 pt-10 px-6 flex flex-col md:flex-row items-end gap-6 pb-6 border-b border-white/5">
        <div className="relative">
          {/* Contenedor del Avatar con gradiente */}
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 p-1 shadow-2xl">
            <div className="w-full h-full rounded-full bg-[#0f0f1e] flex items-center justify-center overflow-hidden">
              {profileImage.url ? (
                <img 
                  src={profileImage.url} 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl font-bold text-white">
                  {user?.username?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          </div>
          
          {/* Badge de Spotify pequeño si la imagen viene de ahí */}
          {profileImage.type === 'spotify' && (
            <div className="absolute -bottom-2 -right-2 bg-green-600 rounded-full p-2 shadow-lg" title="Foto desde Spotify">
              <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
            </div>
          )}
        </div>
        
        {/* Info Textual Principal */}
        <div className="flex-1 mb-2">
          <h2 className="text-sm font-bold text-purple-400 uppercase tracking-wider mb-1">Perfil</h2>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight">
            {spotifyProfile?.display_name || user?.username}
          </h1>
          <p className="text-gray-400 mt-2 flex items-center gap-2">
            <User size={16} /> {user?.email}
          </p>
          
          {spotifyProfile?.display_name && spotifyProfile.display_name !== user?.username && (
            <p className="text-sm text-green-400 mt-1 flex items-center gap-1">
              Conectado como {spotifyProfile.display_name} en Spotify
            </p>
          )}
        </div>
      </div>

      {/* --- 2. CONTENIDO PRINCIPAL (GRID 3 COLUMNAS) --- */}
      <div className="px-6 pb-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* === COLUMNA 1: INFORMACIÓN PERSONAL Y LOGOUT === */}
        <div className="lg:col-span-1 bg-[#151525] rounded-xl border border-white/5 p-6 h-fit">
            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                <User className="text-purple-500" />
                <h3 className="text-xl font-bold text-white">Información Personal</h3>
            </div>
            
            <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                    <label className="text-xs text-gray-400 font-bold uppercase ml-1">Nombre de usuario</label>
                    <input 
                        type="text" 
                        value={profileData.username}
                        onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className="text-xs text-gray-400 font-bold uppercase ml-1">Email</label>
                    <input 
                        type="email" 
                        value={profileData.email}
                        onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                        className={inputClass}
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-gray-400 font-bold uppercase ml-1">Nombre</label>
                        <input 
                            type="text" 
                            value={profileData.first_name}
                            onChange={(e) => setProfileData({...profileData, first_name: e.target.value})}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-gray-400 font-bold uppercase ml-1">Apellido</label>
                        <input 
                            type="text" 
                            value={profileData.last_name}
                            onChange={(e) => setProfileData({...profileData, last_name: e.target.value})}
                            className={inputClass}
                        />
                    </div>
                </div>

                <button 
                    type="submit" 
                    disabled={isLoading} 
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold mt-4 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                    <Save size={18} /> Guardar Cambios
                </button>
            </form>

            {/* BOTÓN DE CERRAR SESIÓN */}
            <div className="mt-6 pt-6 border-t border-blue-500/20">
                <button 
                    onClick={handleLogout}
                    className="w-full py-3 bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 hover:text-white rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 border border-gray-700/50 hover:border-gray-600"
                >
                    <LogOut size={18} />
                    Cerrar Sesión
                </button>
            </div>
        </div>

        {/* === COLUMNA 2: VINCULACIÓN Y SEGURIDAD === */}
        <div className="lg:col-span-1 flex flex-col gap-6">
            
            {/* TARJETA SPOTIFY */}
            <div className="bg-[#151525] rounded-xl border border-white/5 p-6">
                <div className="flex items-center gap-3 mb-4">
                    {/* Icono Spotify SVG */}
                    <svg className="w-6 h-6 text-green-500" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                    </svg>
                    <h3 className="text-xl font-bold text-white">Cuentas Vinculadas</h3>
                </div>
                
                <div className="bg-black/20 p-4 rounded-lg flex items-center justify-between border border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#1db954] rounded-full flex items-center justify-center">
                            {spotifyProfile?.images?.[0]?.url ? (
                                <img 
                                    src={spotifyProfile.images[0].url} 
                                    alt="Spotify" 
                                    className="w-10 h-10 rounded-full object-cover"
                                />
                            ) : (
                                <svg className="w-6 h-6 text-black" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                                </svg>
                            )}
                        </div>
                        <div>
                            <p className="font-bold text-white">Spotify</p>
                            <p className={`text-xs ${user?.spotify_linked ? 'text-green-400' : 'text-gray-500'}`}>
                                {user?.spotify_linked ? 'Conectado' : 'No conectado'}
                            </p>
                            {spotifyProfile?.display_name && (
                                <p className="text-xs text-green-300">{spotifyProfile.display_name}</p>
                            )}
                        </div>
                    </div>
                    
                    <button 
                        onClick={handleSpotifyAction}
                        disabled={isLoading}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-all border disabled:opacity-50 ${
                            user?.spotify_linked 
                            ? 'border-red-500/50 text-red-400 hover:bg-red-500/10' 
                            : 'bg-green-600 text-white hover:bg-green-500 border-transparent'
                        }`}
                    >
                        {user?.spotify_linked ? 'Desvincular' : 'Conectar'}
                    </button>
                </div>
            </div>

            {/* TARJETA CAMBIO DE CONTRASEÑA */}
            <div className="bg-[#151525] rounded-xl border border-white/5 p-6 flex-1">
                <div className="flex items-center gap-3 mb-4">
                    <Lock className="text-blue-500" />
                    <h3 className="text-xl font-bold text-white">Seguridad</h3>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-3">
                    <input 
                        type="password" 
                        placeholder="Contraseña actual"
                        value={passwordData.old_password}
                        onChange={(e) => setPasswordData({...passwordData, old_password: e.target.value})}
                        className={inputClass}
                    />
                    <input 
                        type="password" 
                        placeholder="Nueva contraseña"
                        value={passwordData.new_password}
                        onChange={(e) => setPasswordData({...passwordData, new_password: e.target.value})}
                        className={inputClass}
                    />
                    <input 
                        type="password" 
                        placeholder="Confirmar nueva contraseña"
                        value={passwordData.confirm_password}
                        onChange={(e) => setPasswordData({...passwordData, confirm_password: e.target.value})}
                        className={inputClass}
                    />
                    <button 
                        type="submit" 
                        disabled={isLoading} 
                        className="w-full py-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-500/30 rounded-lg font-bold text-sm transition-all mt-2 disabled:opacity-50"
                    >
                        Actualizar Contraseña
                    </button>
                </form>
            </div>
        </div>

        {/* === COLUMNA 3: ZONA DE PELIGRO === */}
        <div className="lg:col-span-1">
            <div className="bg-red-900/10 rounded-xl border border-red-500/20 p-6 h-full relative overflow-hidden group">
                {/* Efecto decorativo */}
                <div className="absolute top-0 right-0 p-20 bg-red-600/5 blur-3xl rounded-full -mr-10 -mt-10 pointer-events-none"></div>

                <div className="flex items-center gap-3 mb-6">
                    <AlertTriangle className="text-red-500" />
                    <h3 className="text-xl font-bold text-red-500">Zona de Peligro</h3>
                </div>

                <div className="space-y-6">
                    <div>
                      <h4 className="font-bold text-white mb-2">Eliminar cuenta</h4>
                      <p className="text-sm text-gray-400 leading-relaxed">
                        Esta acción es <span className="text-red-400 font-semibold">irreversible</span>. 
                        Al eliminar tu cuenta, se eliminarán permanentemente todos tus datos personales.
                      </p>
                      <p className="text-sm text-gray-400 leading-relaxed mt-2">
                        También se <span className="text-red-400 font-semibold">desvincularán todas las integraciones externas</span>, 
                        como tu conexión con Spotify u otros servicios asociados. 
                        No podrás volver a acceder a tu cuenta con esas vinculaciones una vez completada la eliminación.
                      </p>
                    </div>


                    <div className="p-4 bg-red-950/30 rounded-lg border border-red-500/10">
                        <p className="text-xs text-red-300 font-mono mb-4">
                            ADVERTENCIA: No podrás recuperar tu cuenta una vez eliminada.
                        </p>
                        <button 
                            onClick={handleDeleteAccount}
                            disabled={isLoading}
                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-900/20 disabled:opacity-50"
                        >
                            <Trash2 size={18} />
                            Eliminar mi cuenta
                        </button>
                    </div>
                </div>
            </div>
        </div>

      </div>
    </MainLayout>
  );
};

export default Profile;