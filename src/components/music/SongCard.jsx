import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, MoreHorizontal, Heart } from 'lucide-react';
import { useSong } from '../../hooks/useSong';
import toast from 'react-hot-toast';
import PlaylistMenu from './PlaylistMenu';
/**
 * Componente SongCard - Tarjeta versátil para mostrar canciones en dos variantes principales
 * 
 * Características principales:
 * - Dos variantes de visualización: 'row' (lista) y 'card' (grid)
 * - Integración con hook useSong para normalización de datos y acciones
 * - Indicador visual de canción actualmente en reproducción
 * - Acciones contextuales: play/pause, artista, álbum, más opciones
 * - Diseño responsive con columnas condicionales
 * - Efectos hover y estados visuales diferenciados
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.item - Objeto con datos de la canción (estructura flexible)
 * @param {string} [props.variant='card'] - Variante de visualización: 'row' (fila) o 'card' (tarjeta)
 * @param {Function} [props.onPlay] - Función callback personalizada para reproducción
 * @param {Function} [props.onMore] - Función callback para menú de más opciones
 * @param {boolean} [props.showIndex=false] - Mostrar índice numérico (solo variante row)
 * @param {boolean} [props.showAlbum=true] - Mostrar columna de álbum (solo variante row)
 * @param {number} [props.index] - Índice de la canción en la lista (para numeración)
 * @returns {JSX.Element} Componente SongCard renderizado
 * 
 * @example
 * // Variante fila (para listas)
 * <SongCard
 *   variant="row"
 *   item={songData}
 *   index={0}
 *   showIndex={true}
 *   showAlbum={true}
 *   onPlay={(song) => playSong(song)}
 *   onMore={(song) => showOptions(song)}
 * />
 * 
 * @example
 * // Variante tarjeta (para grids)
 * <SongCard
 *   variant="card"
 *   item={songData}
 *   onPlay={handlePlay}
 * />
 * 
 * @example
 * // Sin índice ni álbum (lista compacta)
 * <SongCard
 *   variant="row"
 *   item={songData}
 *   showIndex={false}
 *   showAlbum={false}
 * />
 * 
 * @dependencies
 * - useSong: Hook para normalización de datos y acciones comunes
 * - react-hot-toast: Para notificaciones de funciones no disponibles
 * 
 * @architecture
 * - useSong hook: Maneja toda la lógica de datos y navegación
 * - Variant switching: Renderizado condicional basado en prop 'variant'
 * - Responsive: Columnas que se ocultan/adaptan según breakpoints
 * - Event bubbling: Manejo cuidadoso de propagación de eventos
 */
const SongCard = ({ 
  item, 
  variant = 'card', 
  onPlay, 
  showIndex = false,
  showAlbum = true,
  index
}) => {
  
  /**
   * Hook useSong para normalización de datos y acciones
   * @property {Object} songData - Datos normalizados de la canción
   * @property {boolean} isCurrentSong - Si esta canción es la que se está reproduciendo actualmente
   * @property {boolean} hasArtist - Si la canción tiene datos de artista disponibles
   * @property {boolean} hasAlbum - Si la canción tiene datos de álbum disponibles
   * @property {Object} actions - Funciones de acción (onPlay, onArtistClick, onAlbumClick)
   */
  const { songData, isCurrentSong, hasArtist, hasAlbum, actions } = useSong(item, onPlay);

  /**
   * Ícono de play/pause dinámico basado en estado de reproducción
   */
  const PlayIcon = isCurrentSong ? Pause : Play;

  /**
   * Manejador temporal para función de "Me gusta"
   * @param {Event} e - Evento de clic
   * @description Muestra notificación informando que la función no está disponible
   *              en la API de Spotify
   */
  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    toast('Función de "Me Gusta" no disponible en Spotify API', { 
      icon: 'ℹ️',
      duration: 3000
    });
  };


  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowPlaylistMenu(false);
      }
    };
    if (showPlaylistMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPlaylistMenu]);

  const toggleMenu = (e) => {
    e.stopPropagation();
    setShowPlaylistMenu(!showPlaylistMenu);
  };

  // --- VISTA FILA (LISTA) ---
  /**
   * Renderiza la variante de fila para listas de canciones
   * Diseño de 12 columnas responsivo con controles condicionales
   */
  if (variant === 'row') {
    return (
      <div 
        className="group grid grid-cols-12 gap-4 items-center px-4 py-2 hover:bg-white/10 rounded-md transition-colors duration-200 select-none border-b border-transparent hover:border-transparent"
        onDoubleClick={actions.onPlay}
        role="row"
        aria-label={`Canción: ${songData.title}, Artista: ${songData.subtitle}`}
      >
        {/* Columna 1: Índice/Play (1 columna) */}
        <div className="col-span-1 flex justify-center w-8 text-gray-400 font-medium text-sm">
          {showIndex && (
            <div className="relative flex items-center justify-center w-full">
              {isCurrentSong ? (
                // Ícono de pausa cuando es la canción actual
                <span className="text-green-500" aria-label="Pausar canción actual">
                  <PlayIcon size={16} fill="currentColor" />
                </span>
              ) : (
                // Índice numérico que cambia a botón play en hover
                <>
                  <span className="group-hover:hidden" aria-label={`Posición ${index + 1}`}>
                    {index + 1}
                  </span>
                  <button 
                    className="hidden group-hover:flex items-center justify-center text-white"
                    onClick={actions.onPlay}
                    aria-label={`Reproducir ${songData.title}`}
                  >
                    <Play size={16} fill="white" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Columna 2: Información principal (5-8 columnas según showAlbum) */}
        <div className={`flex items-center gap-3 overflow-hidden ${showAlbum ? 'col-span-10 md:col-span-5' : 'col-span-10 md:col-span-8'}`}>
          {/* Imagen de la canción/álbum */}
          <img 
            src={songData.image} 
            alt={songData.title} 
            className="w-10 h-10 rounded shadow-sm object-cover flex-shrink-0 bg-gray-800" 
            loading="lazy"
          />
          {/* Título y artista */}
          <div className="flex flex-col min-w-0">
            <button
              onClick={actions.onPlay}
              className={`font-medium truncate text-sm text-left hover:underline ${isCurrentSong ? 'text-green-500' : 'text-white'}`}
              aria-label={`Reproducir ${songData.title}`}
              title={songData.title}
            >
              {songData.title}
            </button>
            <button 
              onClick={actions.onArtistClick} 
              disabled={!hasArtist}
              className={`text-gray-400 text-xs truncate text-left ${hasArtist ? 'hover:text-white hover:underline cursor-pointer' : 'cursor-default'}`}
              aria-label={`Ver artista: ${songData.subtitle}`}
              title={songData.subtitle}
            >
              {songData.subtitle}
            </button>
          </div>
        </div>

        {/* Columna 3: Álbum (condicional, 3 columnas) */}
        {showAlbum && (
          <div className="col-span-3 hidden md:flex items-center min-w-0">
            <button 
              onClick={actions.onAlbumClick}
              disabled={!hasAlbum} 
              className={`text-gray-400 text-sm truncate text-left w-full ${hasAlbum ? 'hover:text-white hover:underline cursor-pointer' : 'cursor-default'}`}
              aria-label={`Ver álbum: ${songData.albumName}`}
              title={songData.albumName}
            >
              {songData.albumName}
            </button>
          </div>
        )}

        {/* Columna 4: Fecha agregada (2 columnas, solo desktop) */}
        <div className={`hidden lg:flex text-gray-400 text-sm items-center font-light ${showAlbum ? 'col-span-2' : 'col-span-2'}`}>
          <span aria-label={`Agregada el ${songData.dateAdded}`}>
            {songData.dateAdded}
          </span>
        </div>

        {/* Columna 5: Acciones (1 columna) */}
        <div className="col-span-1 flex items-center justify-end gap-3 text-sm text-gray-400">
          {/* Botón de favoritos (temporal) */}
          <button 
            className="hidden group-hover:block hover:text-white transition-colors" 
            onClick={handleFavoriteClick}
            title="Función no disponible"
            aria-label="Añadir a favoritos (función no disponible)"
          >
            <Heart size={16} />
          </button>
          
          {/* Duración de la canción */}
          <span className="tabular-nums font-light min-w-[40px] text-right" aria-label={`Duración: ${songData.duration}`}>
            {songData.duration}
          </span>
          
          {/* Contenedor relativo para el menú */}
          <div className="relative" ref={menuRef}>
            <button 
              className={`hover:text-white transition-opacity ${showPlaylistMenu ? 'opacity-100 text-white' : 'opacity-0 group-hover:opacity-100'}`}
              onClick={toggleMenu}
              aria-label="Más opciones"
            >
              <MoreHorizontal size={18} />
            </button>

            {/* Renderizado condicional del Menú */}
            {showPlaylistMenu && (
              <PlaylistMenu 
                songId={songData.id}
                songTitle={songData.title}
                onClose={() => setShowPlaylistMenu(false)}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- VISTA TARJETA (GRID) ---
  /**
   * Renderiza la variante de tarjeta para grids y vistas compactas
   * Diseño vertical con imagen prominente y texto debajo
   */
  return (
    <div 
      className="card-gradient p-4 rounded-xl group cursor-pointer flex flex-col h-full relative"
      onClick={actions.onPlay}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { actions.onPlay(); e.preventDefault(); }}}
    >
      <div className="relative mb-4 w-full aspect-square">
        <img src={songData.image} alt={songData.title} className="w-full h-full rounded-lg object-cover shadow-lg bg-gray-800" loading="lazy" />
        <button className={`absolute bottom-2 right-2 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-xl translate-y-2 group-hover:translate-y-0 z-10 hover:scale-105 transition-all duration-300 ${isCurrentSong ? 'opacity-100 bottom-3 translate-y-0' : 'opacity-0 group-hover:opacity-100 group-hover:bottom-3'}`} onClick={actions.onPlay}>
          <PlayIcon size={20} fill="black" className="ml-1 text-black" />
        </button>
        
        {/* Menú en Grid (Esquina superior derecha) */}
        <div className="absolute top-2 right-2 z-20" ref={menuRef}>
           <button 
             onClick={toggleMenu}
             className={`p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm transition-all ${showPlaylistMenu ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
           >
             <MoreHorizontal size={16} />
           </button>
           {showPlaylistMenu && (
              <PlaylistMenu 
                songId={songData.id}
                songTitle={songData.title}
                onClose={() => setShowPlaylistMenu(false)}
              />
           )}
        </div>
      </div>
      
      <div className="flex-1 flex flex-col justify-end">
        <div className={`font-bold truncate mb-1 text-left w-full ${isCurrentSong ? 'text-green-500' : 'text-white'}`} title={songData.title}>{songData.title}</div>
        <button onClick={actions.onArtistClick} disabled={!hasArtist} className={`text-gray-400 text-sm truncate text-left w-full ${hasArtist ? 'hover:text-white hover:underline cursor-pointer' : 'cursor-default'}`}>{songData.subtitle}</button>
      </div>
    </div>
  );
};

export default SongCard;