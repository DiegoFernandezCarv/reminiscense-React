/**
 * Utilidades para formateo de datos (Tiempo, Fechas, Números)
 * @module formatters
 */

/**
 * Convierte milisegundos a formato de tiempo mm:ss
 * Ideal para duración de canciones o progreso del reproductor.
 * 
 * @param {number} ms - Tiempo en milisegundos
 * @returns {string} Tiempo formateado (ej. "3:45" o "0:30")
 */
export const formatDuration = (ms) => {
  if (!ms || isNaN(ms) || ms < 0) return '0:00';
  
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

/**
 * Convierte milisegundos a formato legible de horas y minutos.
 * Ideal para duración total de álbumes o playlists.
 * 
 * @param {number} ms - Tiempo en milisegundos
 * @returns {string} Texto formateado (ej. "1 h 30 min" o "45 min")
 */
export const formatTotalDuration = (ms) => {
  if (!ms || isNaN(ms)) return '0 min';

  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);

  if (hours > 0) {
    return `${hours} h ${minutes} min`;
  }
  return `${minutes} min`;
};

/**
 * Formatea una fecha ISO o string a formato local español.
 * 
 * @param {string|Date} dateString - Fecha a formatear
 * @param {Object} [options] - Opciones de Intl.DateTimeFormat
 * @param {boolean} [options.yearOnly=false] - Si es true, retorna solo el año
 * @returns {string} Fecha formateada (ej. "12 dic 2023" o "2023")
 */
export const formatDate = (dateString, options = {}) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  
  // Validación de fecha inválida
  if (isNaN(date.getTime())) return '-';

  if (options.yearOnly) {
    return date.getFullYear().toString();
  }

  return date.toLocaleDateString('es-ES', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric',
    ...options
  });
};

/**
 * Formatea números grandes con separadores de miles
 * Ideal para contadores de reproducciones o seguidores.
 * 
 * @param {number} num - Número a formatear
 * @returns {string} Número formateado (ej. "1.234.567")
 */
export const formatNumber = (num) => {
  if (!num && num !== 0) return '0';
  return num.toLocaleString('es-ES');
};