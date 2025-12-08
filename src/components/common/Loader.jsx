import React from 'react';

/**
 * Componente Loader animado para estados de carga
 * Ofrece múltiples tamaños y efecto bicolor de rotación
 * Utiliza animación CSS pura sin dependencias externas
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {string} [props.size='medium'] - Tamaño del loader
 *   Opciones: 'small', 'medium', 'large'
 * @returns {JSX.Element} Componente Loader renderizado
 * 
 * @example
 * // Loader mediano (por defecto)
 * <Loader />
 * 
 * @example
 * // Loader pequeño
 * <Loader size="small" />
 * 
 * @example
 * // Loader grande centrado
 * <div className="flex justify-center items-center h-64">
 *   <Loader size="large" />
 * </div>
 */
const Loader = ({ size = 'medium' }) => {
  /**
   * Mapeo de tamaños a clases CSS
   * @type {Object}
   */
  const sizes = {
    small: 'w-5 h-5 border-2',
    medium: 'w-10 h-10 border-3',
    large: 'w-16 h-16 border-4'
  };

  return (
    <div className="flex justify-center items-center p-4" role="status" aria-label="Cargando">
      <div 
        className={`${sizes[size]} rounded-full border-t-transparent border-purple-500 animate-spin`}
        style={{ 
          borderRightColor: 'var(--secondary-blue)', // Color secundario para efecto bicolor
          borderBottomColor: 'transparent',
          borderLeftColor: 'var(--secondary-blue)'
        }}
      ></div>
    </div>
  );
};

export default Loader;