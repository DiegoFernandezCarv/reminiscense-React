import React from 'react';

/**
 * Componente Button reutilizable y personalizable
 * Soporta múltiples variantes visuales y estados de interacción
 * Incluye efectos de transición, hover, y feedback táctil
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {React.ReactNode} props.children - Contenido del botón (texto o elementos hijos)
 * @param {Function} props.onClick - Función a ejecutar al hacer clic
 * @param {string} [props.variant='primary'] - Variante visual del botón
 *   Opciones: 'primary', 'secondary', 'danger', 'ghost'
 * @param {string} [props.className=''] - Clases CSS adicionales para personalización
 * @param {boolean} [props.disabled=false] - Estado deshabilitado del botón
 * @param {string} [props.type='button'] - Tipo HTML del botón ('button', 'submit', 'reset')
 * @returns {JSX.Element} Componente Button renderizado
 * 
 * @example
 * // Botón primario estándar
 * <Button onClick={() => console.log('clicked')}>
 *   Guardar cambios
 * </Button>
 * 
 * @example
 * // Botón secundario deshabilitado
 * <Button 
 *   variant="secondary" 
 *   disabled={true}
 *   onClick={() => {}}
 * >
 *   En proceso...
 * </Button>
 * 
 * @example
 * // Botón de peligro con icono y clase personalizada
 * <Button 
 *   variant="danger"
 *   className="w-full"
 *   onClick={handleDelete}
 * >
 *   <TrashIcon /> Eliminar cuenta
 * </Button>
 */
const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className = '', 
  disabled = false, 
  type = 'button' 
}) => {
  /**
   * Clase base del botón que define el diseño fundamental
   * @type {string}
   */
  const baseClass = "px-6 py-3 rounded-full font-bold transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";
  
  /**
   * Mapeo de variantes visuales con sus clases específicas
   * @type {Object}
   */
  const variants = {
    primary: "btn-primary shadow-lg hover:shadow-purple-500/30",
    secondary: "bg-transparent border border-gray-500 text-white hover:border-white hover:bg-white/10",
    danger: "bg-red-500/10 text-red-500 border border-red-500/50 hover:bg-red-500 hover:text-white",
    ghost: "text-gray-400 hover:text-white hover:bg-white/5"
  };

  return (
    <button 
      type={type}
      className={`${baseClass} ${variants[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;