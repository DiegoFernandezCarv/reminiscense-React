import React from 'react';

/**
 * Componente HighlightedText para resaltar partes específicas de un texto
 * Utiliza coincidencia case-insensitive y escapa caracteres especiales de regex
 * Ideal para funcionalidades de búsqueda y filtrado
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {string} props.text - Texto completo a renderizar
 * @param {string} props.highlight - Fragmento de texto a resaltar
 * @returns {JSX.Element} Componente HighlightedText renderizado
 * 
 * @example
 * // Resaltado básico
 * <HighlightedText 
 *   text="Búsqueda de canciones en Spotify"
 *   highlight="Spotify"
 * />
 * 
 * @example
 * // Resaltado con texto parcial
 * <HighlightedText 
 *   text="Love Story - Taylor Swift"
 *   highlight="love"
 * />
 */
const HighlightedText = ({ text, highlight }) => {
  // Si no hay texto a resaltar, retornar texto normal
  if (!highlight) return <span>{text}</span>;

  /**
   * Escapa caracteres especiales de expresiones regulares
   * @param {string} string - Cadena a escapar
   * @returns {string} Cadena escapada
   */
  const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  /**
   * Divide el texto en partes basadas en el término de búsqueda
   * Coincidencia case-insensitive
   * @type {Array<string>}
   */
  const parts = text.split(new RegExp(`(${escapeRegExp(highlight)})`, 'gi'));

  return (
    <span>
      {parts.map((part, i) => 
        part.toLowerCase() === highlight.toLowerCase() ? (
          // Texto resaltado
          <span key={i} className="bg-blue-600 text-white rounded-[2px] px-0.5">
            {part}
          </span>
        ) : (
          // Texto normal
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
};

export default HighlightedText;