import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate, Link } from 'react-router-dom';
import { Music4, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * Componente para el registro de nuevos usuarios
 * Refactorizado para usar authStore centralizado
 */
const Register = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useAuthStore();
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState(null);

  /**
   * Valida y envía el formulario de registro
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validación de contraseñas coincidentes
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    // Validación de longitud mínima
    if (formData.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    try {
      const dataToSend = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        password2: formData.confirmPassword 
      };
      
      await register(dataToSend);
      toast.success('¡Cuenta creada con éxito!');
      navigate('/');
    } catch (err) {
      console.error('Error en registro:', err);
      
      // Extraer mensaje de error del backend
      const backendError = err.response?.data?.username?.[0] || 
                          err.response?.data?.email?.[0] || 
                          err.message;
      
      setError(backendError || 'El usuario o email ya existen o ocurrió un error.');
    }
  };

  /**
   * Limpia errores al cambiar campos del formulario
   */
  const handleChange = (e) => {
    if (error) setError(null);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card-glass w-full max-w-[500px] p-8 md:p-12 shadow-2xl relative overflow-hidden">
        {/* Efectos de fondo */}
        <div className="absolute top-[-50px] right-[-50px] w-40 h-40 bg-purple-600 rounded-full mix-blend-screen filter blur-[70px] opacity-30"></div>
        <div className="absolute bottom-[-50px] left-[-50px] w-40 h-40 bg-blue-600 rounded-full mix-blend-screen filter blur-[70px] opacity-30"></div>

        {/* Header */}
        <div className="flex flex-col items-center mb-8 relative z-10">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-lg" 
                 style={{ background: 'var(--accent-gradient)' }}>
             <Music4 size={32} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Únete a nosotros</h1>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm mt-2">
                Crea tu cuenta gratis y empieza a escuchar.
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
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 relative z-10">
          <div>
            <label className="text-sm font-bold text-gray-200 mb-1 block">Usuario</label>
            <input
              name="username"
              type="text"
              required
              className={`input-field ${error ? 'error' : ''}`}
              placeholder="¿Cómo te llamamos?"
              value={formData.username}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="text-sm font-bold text-gray-200 mb-1 block">Email</label>
            <input
              name="email"
              type="email"
              required
              className={`input-field ${error ? 'error' : ''}`}
              placeholder="nombre@ejemplo.com"
              value={formData.email}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="text-sm font-bold text-gray-200 mb-1 block">Contraseña</label>
                <input
                name="password"
                type="password"
                required
                className={`input-field ${error ? 'error' : ''}`}
                placeholder="Mínimo 8 caracteres"
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
                />
            </div>

            <div>
                <label className="text-sm font-bold text-gray-200 mb-1 block">Confirmar</label>
                <input
                name="confirmPassword"
                type="password"
                required
                className={`input-field ${error ? 'error' : ''}`}
                placeholder="Repite la contraseña"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isLoading}
                />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-4 btn-primary py-3.5 w-full uppercase tracking-wider text-sm shadow-lg"
          >
            {isLoading ? 'Creando cuenta...' : 'Registrarme'}
          </button>
        </form>

        {/* Link a login */}
        <div className="mt-8 text-center pt-6 border-t relative z-10" style={{ borderColor: 'var(--border-color)' }}>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">
                ¿Ya tienes cuenta?{' '}
                <Link to="/login" className="link-accent font-bold ml-1">
                    Inicia sesión
                </Link>
            </p>
        </div>
      </div>
    </div>
  );
};

export default Register;