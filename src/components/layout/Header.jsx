import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Home, User } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import SearchBar from '../common/SearchBar';

/**
 * Componente Header - Encabezado principal de la aplicación
 * 
 * Características:
 * - Navegación de historial (atrás/adelante)
 * - Botón de inicio con indicador de ubicación actual
 * - Barra de búsqueda condicional
 * - Perfil de usuario con imagen prioritaria (Spotify → Local → Inicial)
 * - Badge visual para perfiles vinculados a Spotify
 * - Diseño responsive con comportamiento adaptable
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {boolean} [props.showSearch=false] - Controla la visibilidad de la barra de búsqueda
 * @returns {JSX.Element} Componente de encabezado
 * 
 * @example
 * // Header con barra de búsqueda
 * <Header showSearch={true} />
 * 
 * @example
 * // Header sin barra de búsqueda
 * <Header />
 * 
 * @description
 * El header se comporta como barra de navegación superior fija.
 * Prioriza imágenes de perfil: Spotify > Avatar local > Inicial del nombre.
 * Muestra badge verde cuando el perfil usa imagen de Spotify.
 */
const Header = ({ showSearch = false }) => {
  /**
   * @hook useNavigate - Para navegación programática
   */
  const navigate = useNavigate();
  
  /**
   * @hook useLocation - Para detectar la ruta actual
   */
  const location = useLocation();
  
  /**
   * @hook useAuthStore - Acceso al store de autenticación
   * @property {Object} user - Datos del usuario en el sistema local
   * @property {Object} spotifyProfile - Perfil de usuario de Spotify (si está vinculado)
   */
  const { user, spotifyProfile } = useAuthStore();

  /**
   * @const {boolean} canGoBack - Determina si hay historial para retroceder
   */
  const canGoBack = window.history.length > 1;

  /**
   * Obtiene la imagen de perfil con prioridad específica:
   * 1. Imagen de Spotify (si está vinculada la cuenta)
   * 2. Avatar del usuario en el sistema local
   * 3. Inicial del nombre o ícono por defecto
   * 
   * @returns {Object} Objeto con la imagen y su tipo
   * @property {string|null} url - URL de la imagen (null si no hay)
   * @property {string} type - Tipo de imagen: 'spotify', 'local', 'initial'
   */
  const getProfileImage = () => {
    // Prioridad 1: Imagen de Spotify (cuenta vinculada)
    if (spotifyProfile?.images && spotifyProfile.images.length > 0) {
      return {
        url: spotifyProfile.images[0].url,
        type: 'spotify'
      };
    }
    
    // Prioridad 2: Avatar del usuario en el sistema local
    if (user?.profile_picture || user?.avatar) {
      return {
        url: user.profile_picture || user.avatar,
        type: 'local'
      };
    }
    
    // Prioridad 3: Sin imagen, se usará ícono o inicial
    return {
      url: null,
      type: 'initial'
    };
  };

  /**
   * @const {Object} profileImage - Imagen de perfil calculada
   */
  const profileImage = getProfileImage();

  return (
    /**
     * Contenedor principal del header
     * - Fondo oscuro con gradiente sutil
     - Altura fija de 64px
     * - Layout flex con tres secciones principales
     * - Z-index alto para mantenerse sobre otros elementos
     */
    <header className="h-16 px-6 flex items-center justify-between bg-[#050511] text-white flex-shrink-0 z-20">
      
      {/* Sección izquierda: Navegación */}
      <div className="flex items-center gap-4">
        {/* Botón de retroceder */}
        <button 
          onClick={() => navigate(-1)} 
          disabled={!canGoBack}
          className="w-8 h-8 bg-[#0f0f1e] hover:bg-white/10 rounded-full flex items-center justify-center text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed border border-white/5"
          aria-label="Volver atrás"
        >
          <ChevronLeft size={20} />
        </button>
        
        {/* Botón de avanzar (actualmente deshabilitado) */}
        <button 
          onClick={() => navigate(1)} 
          disabled={true} 
          className="w-8 h-8 bg-[#0f0f1e] hover:bg-white/10 rounded-full flex items-center justify-center text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed border border-white/5"
          aria-label="Avanzar"
        >
          <ChevronRight size={20} />
        </button>

        {/* Botón de inicio (Home) */}
        <button 
          onClick={() => navigate('/')} 
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all border border-transparent ${
            location.pathname === '/' 
              ? 'bg-white text-black' 
              : 'bg-[#0f0f1e] hover:bg-white/10 text-white border-white/5'
          }`}
          aria-label="Ir al inicio"
          aria-current={location.pathname === '/' ? 'page' : undefined}
        >
          <Home size={20} />
        </button>
      </div>

      {/* Sección central: Barra de búsqueda condicional */}
      <div className="flex-1 px-4 max-w-xl">
        {showSearch && <SearchBar />}
      </div>

      {/* Sección derecha: Perfil de usuario */}
      <div className="flex items-center gap-4">
        {/* Botón de perfil con imagen */}
        <button 
          onClick={() => navigate('/profile')}
          className="bg-[#0f0f1e] hover:bg-white/10 p-1 pr-3 rounded-full flex items-center gap-2 transition-all group border border-white/5 relative"
          aria-label="Ver perfil"
        >
          {/* Contenedor de imagen de perfil */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center overflow-hidden ring-2 ring-transparent group-hover:ring-purple-500 transition-all">
            {profileImage.url ? (
              // Imagen de perfil (Spotify o local)
              <img 
                src={profileImage.url} 
                alt={user?.username || 'Usuario'}
                className="w-full h-full object-cover"
              />
            ) : (
              // Ícono por defecto si no hay imagen
              <User size={16} className="text-white" />
            )}
          </div>
          
          {/* Badge de Spotify (solo se muestra si la imagen es de Spotify) */}
          {profileImage.type === 'spotify' && (
            <div className="absolute -top-1 -right-1 bg-green-600 rounded-full p-1 shadow-lg">
              {/* Ícono SVG de Spotify */}
              <svg className="w-3 h-3 text-black" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
            </div>
          )}
          
          {/* Nombre de usuario (visible en desktop) */}
          <span className="text-sm font-bold text-white hidden md:block">
            {user?.username || 'Usuario'}
          </span>
        </button>
      </div>
    </header>
  );
};

export default Header;
