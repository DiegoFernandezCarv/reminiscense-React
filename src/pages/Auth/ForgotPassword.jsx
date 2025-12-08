import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../api/auth';
import toast from 'react-hot-toast';
import { Music4, ArrowLeft, Mail, AlertCircle } from 'lucide-react';

/**
 * Componente para solicitar restablecimiento de contraseña
 */
const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await authService.requestPasswordReset(email);
      setIsEmailSent(true);
      toast.success('Correo enviado correctamente');
    } catch (err) {
      console.error(err);
      setError('No pudimos encontrar esa cuenta o hubo un error de conexión.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    if (error) setError(null);
    setEmail(e.target.value);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card-glass w-full max-w-[450px] p-8 md:p-12 shadow-2xl relative overflow-hidden">
        <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-purple-600 rounded-full mix-blend-screen filter blur-[60px] opacity-30"></div>
        <div className="absolute bottom-[-50px] right-[-50px] w-32 h-32 bg-blue-600 rounded-full mix-blend-screen filter blur-[60px] opacity-30"></div>

        <div className="flex flex-col items-center mb-8 relative z-10">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-lg" 
                 style={{ background: 'var(--accent-gradient)' }}>
             <Music4 size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Recuperar cuenta</h1>
        </div>

        {!isEmailSent ? (
          <div className="relative z-10">
            <div className="text-center mb-8">
                <p style={{ color: 'var(--text-secondary)' }} className="text-sm leading-relaxed">
                  Ingresa tu correo electrónico y te enviaremos un enlace mágico para volver a entrar.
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
                <label className="text-sm font-bold text-gray-200 mb-2 block" htmlFor="email">
                    Correo electrónico
                </label>
                <input
                  id="email"
                  type="email"
                  className={`input-field ${error ? 'error' : ''}`}
                  placeholder="ejemplo@correo.com"
                  value={email}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 btn-primary py-3.5 w-full uppercase tracking-wider text-sm shadow-lg"
              >
                {loading ? 'Enviando...' : 'Enviar Enlace'}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center animate-fade-in relative z-10">
            <div className="bg-green-500/10 text-green-400 p-4 rounded-xl mb-6 flex items-center justify-center gap-3 border border-green-500/20 shadow-inner">
              <Mail size={24} />
              <span className="font-bold">¡Correo Enviado!</span>
            </div>
            
            <h2 className="text-xl font-bold text-white mb-4">Revisa tu bandeja</h2>
            
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm mb-8 leading-relaxed">
               Hemos enviado las instrucciones a <strong className="text-white">{email}</strong>.<br/>
               Si no aparece en unos minutos, revisa tu carpeta de Spam.
            </p>

            <button 
              onClick={() => setIsEmailSent(false)} 
              className="text-sm text-gray-400 hover:text-white underline transition-colors"
            >
              Intentar con otro correo
            </button>
          </div>
        )}

        <div className="mt-8 text-center pt-6 border-t relative z-10" style={{ borderColor: 'var(--border-color)' }}>
            <Link to="/login" className="link-accent flex items-center justify-center gap-2 text-sm font-medium transition-colors">
                <ArrowLeft size={16} />
                Volver a Iniciar Sesión
            </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;