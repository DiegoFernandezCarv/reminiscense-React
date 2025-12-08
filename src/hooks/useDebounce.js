import { useState, useEffect } from 'react';

/**
 * useDebounce Hook
 * 
 * Hook personalizado que retrasa la actualización de un valor.
 * Útil para búsquedas en tiempo real para evitar llamadas excesivas a la API.
 * 
 * @param {*} value - El valor a debounce
 * @param {number} delay - Tiempo de retraso en milisegundos
 * @returns {*} El valor debounceado
 */
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Configurar el temporizador
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Limpiar el temporizador si el valor cambia antes del delay
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;