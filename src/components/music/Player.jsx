import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSpotify } from '../../hooks/useSpotify';
import { usePlayerStore } from '../../store/playerStore';
import { formatDuration } from '../../utils/formatters'; // Usamos tu helper
import { Play, Pause, SkipBack, SkipForward, Volume2, Volume1, VolumeX, Maximize2, Repeat, Repeat1, Shuffle, ListMusic } from 'lucide-react';

const Player = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Hooks
  const { currentPlayback, isLinked, pause, resume, next, previous, setVolume } = useSpotify();
  
  // Store Global
  const { 
    isShuffled, 
    toggleShuffle, 
    repeatMode, 
    toggleRepeat 
  } = usePlayerStore();

  // Estado Local
  const [localProgress, setLocalProgress] = useState(0);
  const [localVolume, setLocalVolume] = useState(50);
  const [isDraggingVolume, setIsDraggingVolume] = useState(false);

  // Sincronizar volumen inicial
  useEffect(() => {
    if (currentPlayback?.device?.volume_percent) {
      if (!isDraggingVolume) setLocalVolume(currentPlayback.device.volume_percent);
    }
  }, [currentPlayback, isDraggingVolume]);

  // Barra de Progreso simulada
  useEffect(() => {
    if (currentPlayback?.progress_ms) {
      setLocalProgress(currentPlayback.progress_ms);
    }
  }, [currentPlayback]);

  useEffect(() => {
    let interval;
    if (currentPlayback?.is_playing) {
      interval = setInterval(() => {
        setLocalProgress((prev) => prev + 1000);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentPlayback?.is_playing]);

  // Validaciones
  if (!isLinked || !currentPlayback || !currentPlayback.item) return null;

  const { item: track, is_playing: isPlaying } = currentPlayback;
  const durationMs = track.duration_ms;
  const progressPercent = durationMs ? (localProgress / durationMs) * 100 : 0;
  const isQueueOpen = location.pathname === '/queue';

  // --- HANDLERS ---
  const handleTogglePlay = () => isPlaying ? pause() : resume();

  const handleQueueClick = () => {
    isQueueOpen ? navigate(-1) : navigate('/queue');
  };

  const handleVolumeChange = (e) => {
    const newVol = parseInt(e.target.value, 10);
    setLocalVolume(newVol);
    // Debounce simple: llamar a la API
    setVolume(newVol);
  };

  // Icono de volumen dinámico
  const VolumeIcon = localVolume === 0 ? VolumeX : localVolume < 50 ? Volume1 : Volume2;

  // Icono de repetición dinámico
  const getRepeatIcon = () => {
    if (repeatMode === 2) return <Repeat1 size={18} />;
    return <Repeat size={18} />;
  };

  return (
    <footer className="w-full bg-[#181818] border-t border-white/10 h-24 px-4 flex items-center justify-between text-white flex-shrink-0 z-50 select-none">
      
      {/* === IZQUIERDA: Info === */}
      <div className="flex items-center gap-4 w-[30%] min-w-0">
        <div className="relative group flex-shrink-0 cursor-pointer" onClick={() => navigate('/queue')}>
          <img 
            src={track.album.images?.[0]?.url || '/default-album.jpg'} 
            alt={track.name} 
            className="h-14 w-14 rounded-md object-cover shadow-lg group-hover:scale-105 transition-transform"
          />
        </div>
        <div className="flex flex-col min-w-0 overflow-hidden">
          <h4 className="text-sm font-bold hover:underline cursor-pointer truncate text-white" onClick={() => navigate('/queue')}>
            {track.name}
          </h4>
          <p className="text-xs text-gray-400 hover:underline cursor-pointer truncate hover:text-white transition-colors">
            {track.artists.map(a => a.name).join(', ')}
          </p>
        </div>
      </div>

      {/* === CENTRO: Controles === */}
      <div className="flex flex-col items-center w-[40%] max-w-[722px] gap-2">
        <div className="flex items-center gap-6">
          
          {/* ALEATORIO */}
          <button 
            onClick={toggleShuffle}
            className={`transition-all hover:scale-110 ${isShuffled ? 'text-green-500 dot-indicator' : 'text-gray-400 hover:text-white'}`}
            title="Aleatorio"
          >
            <Shuffle size={18} />
          </button>

          <button onClick={() => previous()} className="text-gray-300 hover:text-white transition-colors hover:scale-110">
            <SkipBack size={24} />
          </button>
          
          {/* PLAY / PAUSE */}
          <button 
            onClick={handleTogglePlay}
            className="bg-white text-black rounded-full p-2 hover:scale-105 transition-transform active:scale-95 shadow-md shadow-white/10"
          >
            {isPlaying ? <Pause size={24} fill="black" /> : <Play size={24} fill="black" className="ml-1" />}
          </button>
          
          <button onClick={() => next()} className="text-gray-300 hover:text-white transition-colors hover:scale-110">
            <SkipForward size={24} />
          </button>

          {/* REPETICIÓN */}
          <button 
            onClick={toggleRepeat}
            className={`transition-all hover:scale-110 relative ${repeatMode > 0 ? 'text-green-500 dot-indicator' : 'text-gray-400 hover:text-white'}`}
            title="Repetir"
          >
            {getRepeatIcon()}
          </button>
        </div>
        
        {/* Barra de Progreso */}
        <div className="w-full flex items-center gap-2 text-xs text-gray-400 font-mono">
          <span className="min-w-[40px] text-right">{formatDuration(localProgress)}</span>
          <div className="relative flex-1 h-1 bg-gray-600 rounded-full group">
            <div 
              className="absolute top-0 left-0 h-full bg-white rounded-full group-hover:bg-green-500 transition-colors"
              style={{ width: `${Math.min(progressPercent, 100)}%` }}
            ></div>
            {/* Input range invisible para interacción (opcional, o dejar div visual) */}
          </div>
          <span className="min-w-[40px]">{formatDuration(durationMs)}</span>
        </div>
      </div>

      {/* === DERECHA: Volumen y Cola === */}
      <div className="flex items-center justify-end w-[30%] gap-3">
        
        <button 
          onClick={handleQueueClick}
          className={`transition-colors hover:scale-110 ${isQueueOpen ? 'text-green-500' : 'text-gray-400 hover:text-white'}`}
          title="Cola de reproducción"
        >
          <ListMusic size={20} />
        </button>

        <div className="flex items-center gap-2 w-32 group" 
             onMouseEnter={() => setIsDraggingVolume(true)}
             onMouseLeave={() => setIsDraggingVolume(false)}
        >
          <button onClick={() => setVolume(localVolume === 0 ? 50 : 0)} className="text-gray-400 hover:text-white">
             <VolumeIcon size={20} />
          </button>
          
          {/* SLIDER DE VOLUMEN */}
          <input
            type="range"
            min="0"
            max="100"
            value={localVolume}
            onChange={handleVolumeChange}
            className="w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-white hover:accent-green-500"
          />
        </div>
        
        <button className="text-gray-400 hover:text-white hover:scale-110">
            <Maximize2 size={18} />
        </button>
      </div>
    </footer>
  );
};

export default Player;