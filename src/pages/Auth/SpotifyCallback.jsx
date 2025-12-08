import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore'; 
import { spotifyService } from '../../api/spotify';
import toast from 'react-hot-toast';

/**
 * Componente para manejar el callback de autenticación de Spotify
 * 
 * FLUJOS SOPORTADOS:
 * 1. Login/Registro con Spotify (sin sesión previa) → Backend retorna JWT tokens
 * 2. Vinculación de Spotify a cuenta existente (con sesión) → Solo actualiza vinculación
 * 
 * IMPORTANTE: El backend debe detectar si hay sesión activa y actuar en consecuencia
 * 
 * @component
 */
const SpotifyCallback = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const processedRef = useRef(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [processingStage, setProcessingStage] = useState('Validando código');
  
  const { checkAuth, updateUser, isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    /**
     * Procesa el callback de Spotify OAuth
     * Maneja diferentes escenarios según el estado de autenticación
     */
    const handleCallback = async () => {
      const searchParams = new URLSearchParams(location.search);
      const code = searchParams.get('code');
      const error = searchParams.get('error');

      // ========== VALIDACIÓN INICIAL ==========
      
      // Usuario denegó el acceso
      if (error) {
        console.error('Spotify auth error:', error);
        setErrorMessage('Has denegado el acceso a Spotify');
        toast.error('Has denegado el acceso a Spotify');
        
        setTimeout(() => {
          navigate(isAuthenticated ? '/' : '/login');
        }, 2000);
        return;
      }

      // Sin código, algo salió mal
      if (!code) {
        console.error('No authorization code received from Spotify');
        setErrorMessage('No se recibió código de autorización');
        toast.error('Error en la autenticación con Spotify');
        
        setTimeout(() => {
          navigate(isAuthenticated ? '/' : '/login');
        }, 2000);
        return;
      }

      // Prevenir procesamiento múltiple
      if (processedRef.current) {
        console.log('Callback already processed, ignoring...');
        return;
      }
      processedRef.current = true;

      // ========== PROCESAMIENTO DEL CÓDIGO ==========
      
      console.log('===========================================');
      console.log('SPOTIFY CALLBACK - Starting process');
      console.log('===========================================');
      console.log('Code received:', code.substring(0, 20) + '...');
      console.log('Current auth state:', {
        isAuthenticated,
        hasUser: !!user,
        username: user?.username,
        hasToken: !!localStorage.getItem('access_token')
      });

      try {
        setProcessingStage('Conectando con Spotify');
        
        // Llamar al backend para intercambiar el código
        console.log('Calling spotifyService.handleCallback...');
        const response = await spotifyService.handleCallback(code);
        
        console.log('Backend response received:', {
          hasAccess: !!response?.access,
          hasTokens: !!(response?.tokens),
          hasUser: !!response?.user,
          hasSuccess: !!response?.success,
          spotifyLinked: response?.spotify_linked,
          responseKeys: Object.keys(response || {})
        });

        // ========== ANALIZAR RESPUESTA DEL BACKEND ==========
        
        // Extraer tokens JWT si el backend los devuelve (caso login/registro)
        // Soporta múltiples formatos de respuesta del backend
        const accessToken = response?.access || 
                           response?.tokens?.access ||
                           response?.access_token;
        
        const refreshToken = response?.refresh || 
                            response?.tokens?.refresh ||
                            response?.refresh_token;

        if (accessToken && refreshToken) {
          // ========== CASO 1: Login/Registro con Spotify ==========
          console.log('✓ CASE 1: Login/Register with Spotify - JWT tokens received');
          setProcessingStage('Configurando tu cuenta');
          
          // Guardar tokens en localStorage
          localStorage.setItem('access_token', accessToken);
          localStorage.setItem('refresh_token', refreshToken);
          
          console.log('Tokens saved to localStorage');
          
          // Guardar usuario si viene en la respuesta
          if (response.user) {
            console.log('Updating user data:', response.user);
            updateUser(response.user);
          }
          
          // Actualizar estado completo del usuario y cargar perfil de Spotify
          console.log('Running checkAuth to sync state...');
          const authSuccess = await checkAuth();
          
          console.log('CheckAuth completed:', authSuccess);
          
          toast.success('¡Bienvenido! Cuenta vinculada con Spotify');
          
          // Esperar un momento para que el estado se sincronice
          setTimeout(() => {
            navigate('/');
          }, 500);
          
        } else if (response?.success || response?.spotify_linked !== undefined) {
          // ========== CASO 2: Vinculación a cuenta existente ==========
          console.log('✓ CASE 2: Linking Spotify to existing account');
          setProcessingStage('Vinculando cuenta');
          
          // Verificar que había sesión activa
          const existingToken = localStorage.getItem('access_token');
          
          if (!existingToken) {
            throw new Error('No hay sesión activa. Por favor inicia sesión primero.');
          }
          
          // Actualizar estado del usuario para reflejar la vinculación
          console.log('Running checkAuth to update linked status...');
          await checkAuth();
          
          console.log('Spotify linked successfully');
          
          toast.success('¡Spotify vinculado correctamente!');
          
          setTimeout(() => {
            navigate('/');
          }, 500);
          
        } else {
          // ========== CASO 3: Respuesta inesperada ==========
          console.error('✗ UNEXPECTED RESPONSE FORMAT');
          console.error('Response data:', response);
          
          // Si estaba autenticado, asumir que fue vinculación exitosa
          if (isAuthenticated) {
            console.log('Assuming successful linking due to existing auth');
            await checkAuth();
            toast.success('Spotify vinculado');
            navigate('/');
          } else {
            throw new Error('Respuesta inesperada del servidor. No se recibieron tokens.');
          }
        }
        
        console.log('===========================================');
        console.log('SPOTIFY CALLBACK - Completed successfully');
        console.log('===========================================');
        
      } catch (err) {
        console.error('===========================================');
        console.error('SPOTIFY CALLBACK - ERROR');
        console.error('===========================================');
        console.error('Error object:', err);
        console.error('Error response:', err.response?.data);
        console.error('Error status:', err.response?.status);
        console.error('Error message:', err.message);
        
        // Extraer mensaje de error detallado
        let errMsg = 'Error al conectar con Spotify';
        
        if (err.response?.data) {
          const errorData = err.response.data;
          
          // Diferentes formatos de error del backend
          if (typeof errorData === 'string') {
            errMsg = errorData;
          } else if (errorData.error) {
            errMsg = errorData.error;
          } else if (errorData.detail) {
            errMsg = errorData.detail;
          } else if (errorData.message) {
            errMsg = errorData.message;
          } else if (errorData.code) {
            errMsg = `Error: ${errorData.code}`;
          } else {
            errMsg = JSON.stringify(errorData);
          }
        } else if (err.message) {
          errMsg = err.message;
        }
        
        // Errores específicos comunes
        if (err.response?.status === 400) {
          errMsg = 'Código de autorización inválido o expirado. Intenta de nuevo.';
        } else if (err.response?.status === 401) {
          if (!isAuthenticated) {
            errMsg = 'Por favor inicia sesión primero antes de vincular Spotify.';
          } else {
            errMsg = 'Sesión expirada. Por favor inicia sesión de nuevo.';
          }
        }
        
        console.error('Final error message:', errMsg);
        setErrorMessage(errMsg);
        toast.error(errMsg);
        
        // Esperar 3 segundos antes de redirigir para que el usuario vea el error
        setTimeout(() => {
          // Si estaba autenticado, volver al home, sino al login
          navigate(isAuthenticated ? '/' : '/login');
        }, 3000);
      }
    };

    handleCallback();
  }, [location, navigate, checkAuth, updateUser, isAuthenticated, user]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050511] via-[#0a0a1f] to-[#050511] flex flex-col items-center justify-center text-white p-4">
      {!errorMessage ? (
        <>
          {/* Spinner de carga con logo de Spotify */}
          <div className="relative mb-8">
            <div className="animate-spin rounded-full h-24 w-24 border-t-4 border-b-4 border-green-500"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <svg className="w-10 h-10 text-green-500 animate-pulse" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
            </div>
          </div>
          
          {/* Texto de carga */}
          <h2 className="font-bold text-3xl mb-3 animate-pulse bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
            {processingStage}
          </h2>
          <p className="text-gray-400 text-sm text-center max-w-md mb-6">
            {isAuthenticated 
              ? 'Vinculando tu cuenta de Spotify...' 
              : 'Configurando tu cuenta con Spotify...'
            }
          </p>
          
          {/* Puntos animados */}
          <div className="flex gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-bounce shadow-lg shadow-green-500/50" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 bg-green-500 rounded-full animate-bounce shadow-lg shadow-green-500/50" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 bg-green-500 rounded-full animate-bounce shadow-lg shadow-green-500/50" style={{ animationDelay: '300ms' }}></div>
          </div>
          
          {/* Mensaje de espera */}
          <p className="text-gray-500 text-xs mt-8">
            Esto solo tomará unos segundos...
          </p>
        </>
      ) : (
        <>
          {/* Estado de error */}
          <div className="bg-red-500/10 backdrop-blur-sm border-2 border-red-500/30 rounded-2xl p-8 max-w-md mb-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 bg-red-500/20 rounded-full p-3">
                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-red-400 font-bold text-xl mb-3">Error de Conexión</h3>
                <p className="text-red-300 text-sm leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          </div>
          
          {/* Mensaje de redirección */}
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-gray-400"></div>
            <p>Redirigiendo en unos segundos...</p>
          </div>
        </>
      )}
    </div>
  );
};

export default SpotifyCallback;