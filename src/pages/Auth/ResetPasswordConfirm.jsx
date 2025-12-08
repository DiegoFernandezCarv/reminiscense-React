import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { authService } from '../../api/auth';
import toast from 'react-hot-toast';
import { Music4, CheckCircle, AlertCircle } from 'lucide-react';

/**
 * Componente para confirmar el restablecimiento de contraseña
 */
const ResetPasswordConfirm = () => {
  const { uid, token } = useParams();
  
  const [passwords, setPasswords] = useState({
    new_password: '',
    re_new_password: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (passwords.new_password !== passwords.re_new_password) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (passwords.new_password.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres.');
        return;
    }

    setLoading(true);
    try {
      await authService.confirmPasswordReset({
        uid,
        token,
        new_password: passwords.new_password,
        re_new_password: passwords.re_new_password
      });
      setSuccess(true);
      toast.success('Contraseña actualizada correctamente');
    } catch (err) {
      console.error(err);
      setError('El enlace es inválido o ha expirado. Solicita uno nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    if (error) setError(null);
    setPasswords({...passwords, [e.target.name]: e.target.value});
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card-glass w-full max-w-[450px] p-8 md:p-12 shadow-2xl relative overflow-hidden">
        <div className="absolute top-[-50px] right-[-50px] w-32 h-32 bg-purple-600 rounded-full mix-blend-screen filter blur-[60px] opacity-30"></div>
        <div className="absolute bottom-[-50px] left-[-50px] w-32 h-32 bg-blue-600 rounded-full mix-blend-screen filter blur-[60px] opacity-30"></div>
        
        <div className="flex flex-col items-center mb-8 relative z-10">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-lg" 
                 style={{ background: 'var(--accent-gradient)' }}>
             <Music4 size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Reminiscence</h1>
        </div>

        {!success ? (
          <div className="relative z-10">
            <div className="text-center mb-8">
                <h2 className="text-xl font-bold text-white mb-2">Nueva Contraseña</h2>
                <p style={{ color: 'var(--text-secondary)' }} className="text-sm">
                  Crea una contraseña segura para proteger tu cuenta.
                </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-6 flex items-center gap-3 animate-fade-in">
                <AlertCircle className="text-red-500 min-w-[20px]" size={20} />
                <span className="text-red-400 text-sm font-medium leading-tight">
                  {error}
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="text-sm font-bold text-gray-200 mb-2 block">Nueva Contraseña</label>
                <input
                  name="new_password"
                  type="password"
                  className={`input-field ${error ? 'error' : ''}`}
                  placeholder="Mínimo 8 caracteres"
                  value={passwords.new_password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="text-sm font-bold text-gray-200 mb-2 block">Confirmar Contraseña</label>
                <input
                  name="re_new_password"
                  type="password"
                  className={`input-field ${error ? 'error' : ''}`}
                  placeholder="Repite la contraseña"
                  value={passwords.re_new_password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 btn-primary py-3.5 w-full uppercase tracking-wider text-sm shadow-lg"
              >
                {loading ? 'Actualizando...' : 'Cambiar contraseña'}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center animate-fade-in relative z-10">
             <div className="flex justify-center mb-6">
                <CheckCircle size={64} className="text-green-500 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
             </div>
             
             <h2 className="text-2xl font-bold text-white mb-4">¡Todo listo!</h2>
             
             <div className="bg-green-500/10 text-green-400 p-4 rounded-xl mb-6 border border-green-500/20 text-sm shadow-inner">
                Tu contraseña ha sido restablecida exitosamente.
             </div>

             <p style={{ color: 'var(--text-secondary)' }} className="text-sm mb-8">
                Ya puedes acceder a tu cuenta con tus nuevas credenciales.
             </p>

             <Link 
               to="/login"
               className="btn-primary block w-full py-3.5 text-center uppercase tracking-wider text-sm shadow-lg no-underline"
             >
               Ir a Iniciar Sesión
             </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordConfirm;