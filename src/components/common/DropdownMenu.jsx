import React, { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';

/**
 * Componente DropdownMenu para selección de opciones con cierre automático al hacer clic fuera
 * Diseñado con animaciones, indicador de selección y soporte para teclado
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {boolean} props.isOpen - Estado de visibilidad del menú
 * @param {Function} props.onClose - Función para cerrar el menú
 * @param {Array<Object>} props.options - Lista de opciones disponibles
 * @param {string} props.options[].label - Texto visible de la opción
 * @param {string} props.options[].value - Valor interno de la opción
 * @param {string} props.selectedValue - Valor actualmente seleccionado
 * @param {Function} props.onSelect - Función que se ejecuta al seleccionar una opción
 * @param {string} [props.title] - Título opcional del menú
 * @returns {JSX.Element|null} Componente DropdownMenu renderizado o null si está cerrado
 * 
 * @example
 * // Dropdown básico
 * <DropdownMenu
 *   isOpen={isMenuOpen}
 *   onClose={() => setIsMenuOpen(false)}
 *   options={[
 *     { label: 'Español', value: 'es' },
 *     { label: 'Inglés', value: 'en' },
 *     { label: 'Francés', value: 'fr' }
 *   ]}
 *   selectedValue={selectedLanguage}
 *   onSelect={(value) => setSelectedLanguage(value)}
 *   title="Idioma"
 * />
 */
const DropdownMenu = ({ isOpen, onClose, options, selectedValue, onSelect, title }) => {
  const menuRef = useRef(null);

  /**
   * Maneja el cierre del menú al hacer clic fuera del área del componente
   * Se activa solo cuando el menú está abierto
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  // Si el menú no está abierto, no renderizar nada
  if (!isOpen) return null;

  return (
    <div 
      ref={menuRef}
      className="absolute right-0 top-full mt-2 w-48 bg-[#282828] rounded-md shadow-xl z-50 py-1 border border-white/5 animate-fade-in"
      role="menu"
      aria-orientation="vertical"
    >
      {/* Título opcional del menú */}
      {title && (
        <div className="px-3 py-2 text-xs font-bold text-gray-400 select-none">
          {title}
        </div>
      )}
      
      {/* Lista de opciones */}
      {options.map((option) => {
        const isSelected = selectedValue === option.value;
        return (
          <button
            key={option.value}
            onClick={() => {
              onSelect(option.value);
              onClose();
            }}
            className={`
              w-full text-left px-3 py-2.5 text-sm flex items-center justify-between hover:bg-[#3E3E3E] transition-colors
              ${isSelected ? 'group-hover:shadow-purple-500/30' : 'text-gray-200'}
            `}
            role="menuitem"
            aria-checked={isSelected}
          >
            <span>{option.label}</span>
            {/* Indicador de selección */}
            {isSelected && <Check size={16} className="group-hover:shadow-purple-500/30" />}
          </button>
        );
      })}
    </div>
  );
};

export default DropdownMenu;