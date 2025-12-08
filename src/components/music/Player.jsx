import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSpotify } from '../../hooks/useSpotify';
import { usePlayerStore } from '../../store/playerStore';
import { formatDuration } from '../../utils/formatters';
import { Play, Pause, SkipBack, SkipForward, Volume2, Volume1, VolumeX, Maximize2, Repeat, Repeat1, Shuffle, ListMusic } from 'lucide-react';

/**
 * Componente Player - Reproductor de música fijo en la parte inferior de la aplicación
 * 
 * Características principales (v2 mejorado):
 * - Sistema de volumen persistente mediante store global (Zustand)
 * - Control dual: interfaz local + sincronización con API de Spotify
 * - Barra de progreso en tiempo real con actualización por segundos
 * - Controles completos: play/pause, next/previous, shuffle, repeat
 * - Gestión inteligente de arrastre de volumen (evita conflictos)
 * - Navegación integrada a la página de cola
 * - Estados visuales para modo aleatorio y repetición
 * 
 * @component
 * @returns {JSX.Element|null} Componente Player o null si no hay reproducción activa
 * 
 * @example
 * // El Player se renderiza automáticamente cuando:
 * // 1. Spotify está vinculado (isLinked = true)
 * // 2. Hay una canción en reproducción (currentPlayback.item existe)
 * 
 * @dependencies
 * - useSpotify: Control de hardware (play/pause/volume API)
 * - usePlayerStore: Estado global (volumen persistente, lógica de navegación)
 * - react-router-dom: Navegación entre páginas
 * 
 * @architecture
 * - Volume Flow: UI → store persistente → API Spotify
 * - Progress Flow: API Spotify → UI local → actualización en tiempo real
 * - Control Flow: Botones → store/API según corresponda
 */
const Player = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // 1. Hook de Spotify para control de hardware (API calls)
  const { 
    currentPlayback, 
    isLinked, 
    pause, 
    resume, 
    setVolume: setApiVolume  // Renombrado para claridad
  } = useSpotify();
  
  // 2. Store global para estado persistente y lógica de navegación
  const { 
    isShuffled, 
    toggleShuffle, 
    repeatMode, 
    toggleRepeat,
    playNext,
    playPrevious,
    // Volumen persistente (almacenado en localStorage via store)
    volume,       
    setLocalVolume 
  } = usePlayerStore();

  // 3. Estados locales
  const [localProgress, setLocalProgress] = useState(0);
  const [isDraggingVolume, setIsDraggingVolume] = useState(false);

  // --- Sincronización de Volumen (Comentado por diseño) ---
  /**
   * NOTA: Esta sincronización está comentada intencionalmente.
   * Razón: Preferimos confiar en el volumen persistente del store
   * en lugar de sincronizar automáticamente con Spotify.
   * 
   * Si se deshabilita y el usuario cambia volumen desde otro dispositivo,
   * el valor podría divergir, pero mantenemos consistencia en la UI local.
   */
  useEffect(() => {
    // Si quisieras sincronización bidireccional, descomentar:
    // if (currentPlayback?.device?.volume_percent !== null && !isDraggingVolume) {
    //   setLocalVolume(currentPlayback.device.volume_percent);
    // }
  }, [currentPlayback, isDraggingVolume, setLocalVolume]);

  // --- Sincronización de Progreso ---
  /**
   * Sincroniza el progreso local con el progreso actual de Spotify
   * Se ejecuta cada vez que cambia currentPlayback.progress_ms
   */
  useEffect(() => {
    if (currentPlayback?.progress_ms) {
      setLocalProgress(currentPlayback.progress_ms);
    }
  }, [currentPlayback]);

  // --- Actualización en tiempo real del progreso ---
  /**
   * Simula el avance de la canción cuando está en reproducción
   * Actualiza cada segundo (1000ms) para crear efecto de reloj
   */
  useEffect(() => {
    let interval;
    if (currentPlayback?.is_playing) {
      interval = setInterval(() => {
        setLocalProgress((prev) => prev + 1000);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentPlayback?.is_playing]);

  // --- Renderizado condicional ---
  /**
   * No renderizar el player si:
   * 1. Spotify no está vinculado
   * 2. No hay datos de reproducción
   * 3. No hay canción activa en reproducción
   */
  if (!isLinked || !currentPlayback || !currentPlayback.item) return null;

  // --- Variables derivadas ---
  const { item: track, is_playing: isPlaying } = currentPlayback;
  const durationMs = track.duration_ms;
  const progressPercent = durationMs ? (localProgress / durationMs) * 100 : 0;
  const isQueueOpen = location.pathname === '/queue';

  // --- Manejadores de eventos ---

  /**
   * Alterna entre reproducción y pausa
   */
  const handleTogglePlay = () => isPlaying ? pause() : resume();

  /**
   * Navega a/desde la página de cola de reproducción
   */
  const handleQueueClick = () => isQueueOpen ? navigate(-1) : navigate('/queue');

  /**
   * Maneja cambios en el control de volumen
   * Flujo: UI → Store persistente → API Spotify
   * @param {Event} e - Evento del input range
   */
  const handleVolumeChange = (e) => {
    const newVol = parseInt(e.target.value, 10);
    
    // 1. Actualizar store local (persistencia)
    setLocalVolume(newVol);
    
    // 2. Enviar a API de Spotify (hardware)
    setApiVolume(newVol);
  };

  /**
   * Alterna entre mute (0) y volumen predeterminado (50)
   */
  const toggleMute = () => {
    const newVol = volume === 0 ? 50 : 0;
    setLocalVolume(newVol);
    setApiVolume(newVol);
  };

  /**
   * Determina qué ícono de volumen mostrar según nivel actual
   */
  const VolumeIcon = volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2;

  /**
   * Determina qué ícono de repetición mostrar según modo actual
   */
  const getRepeatIcon = () => repeatMode === 2 ? <Repeat1 size={18} /> : <Repeat size={18} />;

  return (
    /**
     * Contenedor principal del player (footer fijo)
     * - Altura fija: 96px (h-24)
     * - Fondo oscuro con borde superior sutil
     * - Z-index alto para mantenerse sobre contenido
     * - Layout flex con tres secciones proporcionales
     */
    <footer className="w-full bg-[#181818] border-t border-white/10 h-24 px-4 flex items-center justify-between text-white flex-shrink-0 z-50 select-none">
      
      {/* SECCIÓN IZQUIERDA: Información de la canción (30% ancho) */}
      <div className="flex items-center gap-4 w-[30%] min-w-0">
        {/* Imagen del álbum (clickable para ir a cola) */}
        <div 
          className="relative group flex-shrink-0 cursor-pointer" 
          onClick={() => navigate('/queue')}
          role="button"
          aria-label="Ver detalles de la canción actual"
          tabIndex={0}
        >
          <img 
            src={track.album.images?.[0]?.url || '/default-album.jpg'} 
            alt={track.name} 
            className="h-14 w-14 rounded-md object-cover shadow-lg group-hover:scale-105 transition-transform"
            loading="lazy"
          />
        </div>
        
        {/* Título y artista */}
        <div className="flex flex-col min-w-0 overflow-hidden">
          <h4 
            className="text-sm font-bold hover:underline cursor-pointer truncate text-white" 
            onClick={() => navigate('/queue')}
            title={track.name}
          >
            {track.name}
          </h4>
          <p 
            className="text-xs text-gray-400 hover:underline cursor-pointer truncate hover:text-white transition-colors"
            title={track.artists.map(a => a.name).join(', ')}
          >
            {track.artists.map(a => a.name).join(', ')}
          </p>
        </div>
      </div>

      {/* SECCIÓN CENTRAL: Controles principales (40% ancho) */}
      <div className="flex flex-col items-center w-[40%] max-w-[722px] gap-2">
        {/* Fila superior: Botones de control */}
        <div className="flex items-center gap-6">
          {/* Botón de aleatorio (shuffle) */}
          <button 
            onClick={toggleShuffle}
            className={`transition-all hover:scale-110 ${isShuffled ? 'text-green-500 dot-indicator' : 'text-gray-400 hover:text-white'}`}
            title="Activar/desactivar modo aleatorio"
            aria-label={isShuffled ? "Desactivar aleatorio" : "Activar aleatorio"}
          >
            <Shuffle size={18} />
          </button>

          {/* Botón de canción anterior */}
          <button 
            onClick={playPrevious}
            className="text-gray-300 hover:text-white transition-colors hover:scale-110"
            title="Canción anterior"
            aria-label="Canción anterior"
          >
            <SkipBack size={24} />
          </button>
          
          {/* Botón principal de play/pause */}
          <button 
            onClick={handleTogglePlay}
            className="bg-white text-black rounded-full p-2 hover:scale-105 transition-transform active:scale-95 shadow-md shadow-white/10"
            title={isPlaying ? "Pausar" : "Reproducir"}
            aria-label={isPlaying ? "Pausar" : "Reproducir"}
          >
            {isPlaying ? <Pause size={24} fill="black" /> : <Play size={24} fill="black" className="ml-1" />}
          </button>
          
          {/* Botón de siguiente canción */}
          <button 
            onClick={playNext}
            className="text-gray-300 hover:text-white transition-colors hover:scale-110"
            title="Siguiente canción"
            aria-label="Siguiente canción"
          >
            <SkipForward size={24} />
          </button>

          {/* Botón de repetición */}
          <button 
            onClick={toggleRepeat}
            className={`transition-all hover:scale-110 relative ${repeatMode > 0 ? 'text-green-500 dot-indicator' : 'text-gray-400 hover:text-white'}`}
            title={`Modo repetición: ${repeatMode === 2 ? 'Una canción' : repeatMode === 1 ? 'Todo' : 'Desactivado'}`}
            aria-label={`Cambiar modo repetición (actual: ${repeatMode === 2 ? 'Una canción' : repeatMode === 1 ? 'Todo' : 'Desactivado'})`}
          >
            {getRepeatIcon()}
          </button>
        </div>
        
        {/* Fila inferior: Barra de progreso */}
        <div className="w-full flex items-center gap-2 text-xs text-gray-400 font-mono">
          {/* Tiempo transcurrido */}
          <span className="min-w-[40px] text-right" aria-label="Tiempo transcurrido">
            {formatDuration(localProgress)}
          </span>
          
          {/* Barra de progreso visual */}
          <div 
            className="relative flex-1 h-1 bg-gray-600 rounded-full group" 
            role="slider"
            aria-label="Progreso de la canción"
            aria-valuenow={progressPercent}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div 
              className="absolute top-0 left-0 h-full bg-white rounded-full group-hover:bg-green-500 transition-colors"
              style={{ width: `${Math.min(progressPercent, 100)}%` }}
            ></div>
          </div>
          
          {/* Duración total */}
          <span className="min-w-[40px]" aria-label="Duración total">
            {formatDuration(durationMs)}
          </span>
        </div>
      </div>

      {/* SECCIÓN DERECHA: Volumen y accesos (30% ancho) */}
      <div className="flex items-center justify-end w-[30%] gap-3">
        {/* Botón de cola de reproducción */}
        <button 
          onClick={handleQueueClick}
          className={`transition-colors hover:scale-110 ${isQueueOpen ? 'text-green-500' : 'text-gray-400 hover:text-white'}`}
          title={isQueueOpen ? "Cerrar cola" : "Ver cola de reproducción"}
          aria-label={isQueueOpen ? "Cerrar cola" : "Ver cola de reproducción"}
        >
          <ListMusic size={20} />
        </button>

        {/* Control de volumen con arrastre inteligente */}
        <div 
          className="flex items-center gap-2 w-32 group" 
          onMouseEnter={() => setIsDraggingVolume(true)}
          onMouseLeave={() => setIsDraggingVolume(false)}
        >
          {/* Botón de mute/unmute */}
          <button 
            onClick={toggleMute}
            className="text-gray-400 hover:text-white"
            title={volume === 0 ? "Activar sonido" : "Silenciar"}
            aria-label={volume === 0 ? "Activar sonido" : "Silenciar"}
          >
            <VolumeIcon size={20} />
          </button>
          
          {/* Slider de volumen (valor sincronizado con store) */}
          <input
            type="range"
            min="0"
            max="100"
            value={volume} 
            onChange={handleVolumeChange}
            className="w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-white hover:accent-green-500"
            title={`Volumen: ${volume}%`}
            aria-label="Control de volumen"
          />
        </div>
        
        {/* Botón de pantalla completa (placeholder funcionalidad) */}
        <button 
          className="text-gray-400 hover:text-white hover:scale-110"
          title="Pantalla completa"
          aria-label="Activar pantalla completa"
        >
          <Maximize2 size={18} />
        </button>
      </div>
    </footer>
  );
};

export default Player;
