import React from 'react';
import MainLayout from '../components/layout/MainLayout';
import SongCard from '../components/music/SongCard';
import { usePlayerStore } from '../store/playerStore';
import { ListMusic } from 'lucide-react';
import { formatDuration } from '../utils/formatters';

/**
 * Página de Cola de Reproducción - Vista detallada de la cola actual del reproductor
 * 
 * Características principales:
 * - Muestra la canción actualmente en reproducción con estilo destacado
 * - Lista completa de canciones pendientes en la cola
 * - Navegación rápida a cualquier canción de la cola
 * - Información clara del progreso y estructura de la cola
 * - Estados visuales para cola vacía o sin reproducción activa
 * - Integración completa con store global del reproductor
 * 
 * @component
 * @returns {JSX.Element} Página de cola de reproducción completa
 * 
 * @example
 * // Navegación a la página
 * navigate('/queue');
 * 
 * @routing
 * - Path: `/queue`
 * 
 * @sections
 * 1. Header: Información general de la cola
 * 2. "Sonando ahora": Canción actualmente en reproducción
 * 3. "A continuación": Lista de canciones pendientes
 * 4. Estado vacío: Cuando no hay cola o reproducción activa
 * 
 * @features
 * - Salto directo a cualquier canción de la cola
 * - Índices numerados para seguimiento visual
 * - Diseño responsive con grid adaptable
 * - Animaciones de fade-in para transiciones suaves
 * - Estados diferenciados para canción actual vs siguientes
 * 
 * @data-source
 * - usePlayerStore: Store global del reproductor que contiene:
 *   - queue: Array completo de canciones en cola
 *   - currentTrack: Canción actualmente en reproducción
 *   - currentIndex: Índice de la canción actual en la cola
 *   - startPlayback: Función para cambiar la canción actual
 */
const Queue = () => {
  // ========== STORE GLOBAL DEL REPRODUCTOR ==========
  
  /**
   * Estado global del reproductor desde Zustand
   * @property {Array} queue - Lista completa de canciones en cola
   * @property {Object|null} currentTrack - Canción actual en reproducción
   * @property {number} currentIndex - Posición actual en la cola
   * @property {Function} startPlayback - Función para cambiar reproducción
   */
  const { queue, currentTrack, currentIndex, startPlayback } = usePlayerStore();

  // ========== CÁLCULOS DERIVADOS ==========
  
  /**
   * Canciones pendientes después de la actual
   * Se calcula rebanando el array desde currentIndex + 1
   * @type {Array}
   */
  const nextUp = queue && queue.length > 0 ? queue.slice(currentIndex + 1) : [];

  // ========== MANEJADORES DE EVENTOS ==========
  
  /**
   * Salta a una canción específica en la cola
   * Busca la canción por ID y la establece como actual
   * @param {Object} track - Canción a la que saltar
   */
  const handleJumpToTrack = (track) => {
    const indexInQueue = queue.findIndex(t => t.id === track.id);
    if (indexInQueue !== -1) {
      startPlayback(queue, indexInQueue);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto pt-6 px-4 pb-20">
        
        {/* === HEADER DE LA PÁGINA === */}
        <div className="mb-8 flex items-center gap-3 border-b border-white/10 pb-4">
          <ListMusic size={32} className="text-purple-500" aria-hidden="true" />
          <h1 className="text-3xl font-bold text-white">Cola de reproducción</h1>
          <span 
            className="text-gray-500 text-sm ml-auto font-mono"
            aria-label={`Total de canciones en cola: ${queue.length}`}
          >
            {queue.length} canciones
          </span>
        </div>

        {/* === SECCIÓN: "SONANDO AHORA" === */}
        {currentTrack ? (
          <div className="mb-10 animate-fade-in" role="region" aria-label="Canción actual">
            <h2 className="text-sm font-bold text-green-400 uppercase mb-4 tracking-wider">
              Sonando ahora
            </h2>
            {/* Contenedor destacado para la canción actual */}
            <div 
              className="bg-gradient-to-r from-purple-900/20 to-transparent border border-purple-500/20 rounded-xl p-2"
              role="article"
              aria-label={`Canción actual: ${currentTrack.title} por ${currentTrack.artist}`}
            >
              {/* 
                NOTA: currentTrack ya está normalizado en el store global
                Contiene propiedades uiImage, uiTitle, uiSubtitle, etc.
              */}
              <SongCard 
                item={currentTrack} 
                variant="row" 
                showIndex={false}
                // onPlay vacío porque ya está reproduciéndose
                aria-current="true"
              />
            </div>
          </div>
        ) : (
          /* Estado: Sin reproducción activa */
          <div 
            className="text-center py-10 bg-white/5 rounded-xl border border-dashed border-white/10"
            role="status"
            aria-label="No hay reproducción activa"
          >
            <p className="text-gray-400">No hay nada sonando. ¡Busca algo de música!</p>
          </div>
        )}

        {/* === SECCIÓN: "A CONTINUACIÓN" === */}
        <div className="animate-fade-in" role="region" aria-label="Canciones siguientes">
          <h2 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">
            A continuación
          </h2>
          
          {nextUp.length > 0 ? (
            <div className="flex flex-col">
              {/* Encabezados de la tabla */}
              <div 
                className="grid grid-cols-12 gap-4 px-4 py-2 border-b border-white/5 text-gray-500 text-[10px] uppercase tracking-wider mb-2"
                role="row"
                aria-hidden="true"
              >
                <div className="col-span-1 text-center">#</div>
                <div className="col-span-10 md:col-span-8">Título</div> 
                {/* Columna vacía para alineación con SongCard */}
                <div className="col-span-2 hidden lg:block text-right"></div>
                <div className="col-span-1 text-right"></div>
              </div>

              {/* Lista de canciones siguientes */}
              {nextUp.map((track, index) => (
                <SongCard
                  key={`${track.id}-${index}-${currentIndex}`}
                  item={track}
                  variant="row"
                  index={index + 1} // Índice relativo (empezando en 1)
                  showIndex={true}
                  showAlbum={false} // Ocultar columna de álbum para ahorrar espacio
                  onPlay={() => handleJumpToTrack(track)}
                  aria-label={`Saltar a: ${track.title}`}
                />
              ))}
            </div>
          ) : (
            /* Estado: Fin de la cola */
            <div 
              className="text-gray-500 text-sm mt-4 p-4 text-center italic"
              role="status"
              aria-label="Fin de la cola de reproducción"
            >
              Fin de la cola.
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Queue;