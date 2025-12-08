import React from 'react';

/**
 * Componente Input reutilizable con soporte para etiquetas, validación y estados de error
 * Diseñado para formularios con estética moderna y retroalimentación visual clara
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {string} [props.label] - Texto de la etiqueta opcional
 * @param {string} [props.error] - Mensaje de error a mostrar debajo del input
 * @param {Object} [props] - Resto de props que se pasan al elemento input nativo
 * @returns {JSX.Element} Componente Input renderizado
 * 
 * @example
 * // Input básico con etiqueta
 * <Input 
 *   label="Correo electrónico"
 *   type="email"
 *   placeholder="ejemplo@correo.com"
 *   value={email}
 *   onChange={(e) => setEmail(e.target.value)}
 * />
 * 
 * @example
 * // Input con validación y mensaje de error
 * <Input 
 *   label="Contraseña"
 *   type="password"
 *   value={password}
 *   onChange={(e) => setPassword(e.target.value)}
 *   error={passwordError}
 *   required
 * />
 */
const Input = ({ label, error, ...props }) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Etiqueta opcional */}
      {label && (
        <label className="text-sm font-bold text-gray-200 ml-1">
          {label}
        </label>
      )}
      
      {/* Input principal */}
      <input
        className={`input-field ${error ? 'border-red-500 focus:border-red-500' : ''}`}
        {...props}
      />
      
      {/* Mensaje de error con animación */}
      {error && (
        <span className="text-red-400 text-xs ml-1 animate-fade-in">
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;