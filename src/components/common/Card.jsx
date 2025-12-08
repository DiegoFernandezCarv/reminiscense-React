import React from 'react';

/**
 * Componente Card para agrupar contenido con efectos visuales y opciones de interacción
 * Implementa diseño "glassmorphism" con posibilidad de efectos hover y clic
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {React.ReactNode} props.children - Contenido de la tarjeta
 * @param {string} [props.className=''] - Clases CSS adicionales para personalización
 * @param {boolean} [props.hoverEffect=false] - Habilita efecto visual al pasar el cursor
 * @param {Function} [props.onClick] - Función a ejecutar al hacer clic en la tarjeta
 * @param {Object} [props] - Resto de props que se pasan al div contenedor
 * @returns {JSX.Element} Componente Card renderizado
 * 
 * @example
 * // Card estándar 
 * <Card>
 *   <h3>Título de la tarjeta</h3>
 *   <p>Contenido descriptivo de la tarjeta.</p>
 * </Card>
 * 
 * @example
 * // Card con efecto hover y clicable
 * <Card 
 *   hoverEffect={true}
 *   onClick={() => navigate('/detalles')}
 *   className="max-w-sm"
 * >
 *   <img src="/album-cover.jpg" alt="Portada del álbum" />
 *   <h4>Nombre del álbum</h4>
 *   <p>Artista</p>
 * </Card>
 */
const Card = ({ children, className = '', hoverEffect = false, onClick, ...props }) => {
  return (
    <div 
      className={`
        card-glass p-6 
        ${hoverEffect ? 'group-hover:shadow-purple-500/30 transition-colors duration-300' : ''} 
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick();
          e.preventDefault();
        }
      } : undefined}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;