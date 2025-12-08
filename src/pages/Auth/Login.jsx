import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate, Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * Componente para el inicio de sesión de usuarios
 * Refactorizado para usar authStore centralizado
 */
const Login = () => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState(null);

  const { login, isLoading, linkSpotify } = useAuthStore();
  const navigate = useNavigate();

  /**
   * Maneja el envío del formulario de login
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      await login(formData);
      toast.success('¡Bienvenido de nuevo!');
      navigate('/');
    } catch (err) {
      console.error('Error en login:', err);
      setError(err.message || 'El nombre de usuario o la contraseña son incorrectos.');
    }
  };

  /**
   * Inicia el flujo de autenticación con Spotify
   */
  const handleSpotifyLogin = async () => {
    try {
      await linkSpotify();
    } catch (error) {
      console.error('Error al iniciar login con Spotify:', error);
      toast.error(error.message || "Error al conectar con Spotify");
    }
  };

  /**
   * Limpia errores al cambiar campos del formulario
   */
  const handleChange = (e) => {
    if (error) setError(null);
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card-glass w-full max-w-[450px] p-8 md:p-12 shadow-2xl relative overflow-hidden">
        {/* Efectos de fondo */}
        <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-purple-600 rounded-full mix-blend-screen filter blur-[60px] opacity-30"></div>
        <div className="absolute bottom-[-50px] right-[-50px] w-32 h-32 bg-blue-600 rounded-full mix-blend-screen filter blur-[60px] opacity-30"></div>

        {/* Logo y título */}
        <div className="flex flex-col items-center mb-8 relative z-10">
            <div className="w-20 h-20 mb-4 object-contain drop-shadow-lg rounded-full" >
             <img 
               src={'/src/assets/img/icon.png'} 
               alt="Logo" 
             />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Reminiscence</h1>
        </div>

        {/* Subtítulo */}
        <div className="text-center mb-6 relative z-10">
            <h2 className="text-2xl font-bold text-white mb-2">Bienvenido de nuevo</h2>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">
                Inicia sesión para continuar tu viaje musical.
            </p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-6 flex items-center gap-3 animate-fade-in relative z-10">
            <AlertCircle className="text-red-500 min-w-[20px]" size={20} />
            <span className="text-red-400 text-sm font-medium leading-tight">
              {error}
            </span>
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-200" htmlFor="username">
                Nombre de usuario
            </label>
            <input
              id="username"
              type="text"
              className={`input-field ${error ? 'error' : ''}`}
              placeholder="Tu nombre de usuario"
              value={formData.username}
              onChange={handleChange}
              required
              disabled={isLoading}
            />
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-200" htmlFor="password">
                Contraseña
            </label>
            <input
              id="password"
              type="password"
              className={`input-field ${error ? 'error' : ''}`}
              placeholder="Tu contraseña"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={isLoading}
            />
          </div>

          <div className="flex justify-end">
            <Link 
                to="/forgot-password" 
                className="link-accent text-sm"
            >
                ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 btn-primary py-3.5 w-full uppercase tracking-wider text-sm"
          >
            {isLoading ? 'Iniciando...' : 'Iniciar Sesión'}
          </button>
        </form>

        {/* Separador */}
        <div className="relative my-8 flex items-center justify-center z-10">
            <div className="absolute w-full h-[1px]" style={{ background: 'var(--border-color)' }}></div>
            <span className="relative px-4 text-xs font-bold uppercase tracking-widest" 
                  style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)' }}>
                O
            </span>
        </div>

        {/* Botón de Spotify */}
        <button 
            onClick={handleSpotifyLogin}
            disabled={isLoading}
            className="w-full btn-spotify py-3 flex items-center justify-center gap-3 relative z-10"
        >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
            </svg>
            Continuar con Spotify
        </button>

        {/* Link a registro */}
        <div className="mt-8 text-center pt-6 border-t relative z-10" style={{ borderColor: 'var(--border-color)' }}>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">
                ¿No tienes una cuenta?{' '}
                <Link to="/register" className="link-accent font-bold ml-1">
                    Regístrate
                </Link>
            </p>
        </div>
      </div>
    </div>
  );
};

export default Login;