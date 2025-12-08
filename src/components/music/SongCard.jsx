import React from 'react';
import { Play, Pause, MoreHorizontal, Heart } from 'lucide-react';
import { useSong } from '../../hooks/useSong';
import toast from 'react-hot-toast';

const SongCard = ({ 
  item, 
  variant = 'card', 
  onPlay, 
  onMore,
  showIndex = false,
  showAlbum = true, // Controla si se muestra la columna álbum
  index
}) => {
  
  // Usamos el hook limpio (sin favoritos)
  const { songData, isCurrentSong, hasArtist, hasAlbum, actions } = useSong(item, onPlay);

  const PlayIcon = isCurrentSong ? Pause : Play;

  // Handler temporal para el corazón
  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    toast('Función de "Me Gusta" no disponible en Spotify API', { icon: 'ℹ️' });
  };

  // --- VISTA FILA (LISTA) ---
  if (variant === 'row') {
    return (
      <div 
        className="group grid grid-cols-12 gap-4 items-center px-4 py-2 hover:bg-white/10 rounded-md transition-colors duration-200 select-none border-b border-transparent hover:border-transparent"
        onDoubleClick={actions.onPlay}
      >
        {/* Col 1: Play/Index */}
        <div className="col-span-1 flex justify-center w-8 text-gray-400 font-medium text-sm">
          {showIndex && (
            <div className="relative flex items-center justify-center w-full">
              {isCurrentSong ? (
                <span className="text-green-500"><PlayIcon size={16} fill="currentColor" /></span>
              ) : (
                <>
                  <span className="group-hover:hidden">{index + 1}</span>
                  <button 
                    className="hidden group-hover:flex items-center justify-center text-white"
                    onClick={actions.onPlay}
                  >
                    <Play size={16} fill="white" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Col 2: Info Principal */}
        <div className={`flex items-center gap-3 overflow-hidden ${showAlbum ? 'col-span-10 md:col-span-5' : 'col-span-10 md:col-span-8'}`}>
          <img 
            src={songData.image} 
            alt={songData.title} 
            className="w-10 h-10 rounded shadow-sm object-cover flex-shrink-0 bg-gray-800" 
          />
          <div className="flex flex-col min-w-0">
            <button
              onClick={actions.onPlay}
              className={`font-medium truncate text-sm text-left hover:underline ${isCurrentSong ? 'text-green-500' : 'text-white'}`}
            >
              {songData.title}
            </button>
            <button 
              onClick={actions.onArtistClick} 
              disabled={!hasArtist}
              className={`text-gray-400 text-xs truncate text-left ${hasArtist ? 'hover:text-white hover:underline cursor-pointer' : ''}`}
            >
              {songData.subtitle}
            </button>
          </div>
        </div>

        {/* Col 3: Álbum (Condicional) */}
        {showAlbum && (
          <div className="col-span-3 hidden md:flex items-center min-w-0">
            <button 
              onClick={actions.onAlbumClick}
              disabled={!hasAlbum} 
              className={`text-gray-400 text-sm truncate text-left w-full ${hasAlbum ? 'hover:text-white hover:underline cursor-pointer' : ''}`}
            >
              {songData.albumName}
            </button>
          </div>
        )}

        {/* Col 4: Fecha */}
        <div className={`hidden lg:flex text-gray-400 text-sm items-center font-light ${showAlbum ? 'col-span-2' : 'col-span-2'}`}>
          {songData.dateAdded}
        </div>

        {/* Col 5: Acciones */}
        <div className="col-span-1 flex items-center justify-end gap-3 text-sm text-gray-400">
          <button 
            className="hidden group-hover:block hover:text-white transition-colors" 
            onClick={handleFavoriteClick}
            title="Función no disponible"
          >
            <Heart size={16} />
          </button>
          
          <span className="tabular-nums font-light min-w-[40px] text-right">{songData.duration}</span>
          
          <button 
            className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white transition-opacity"
            onClick={(e) => { e.stopPropagation(); onMore?.(item); }}
          >
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>
    );
  }

  // --- VISTA TARJETA (GRID) ---
  return (
    <div 
      className="card-gradient p-4 rounded-xl group cursor-pointer flex flex-col h-full"
      onClick={actions.onPlay}
    >
      <div className="relative mb-4 w-full aspect-square">
        <img 
          src={songData.image} 
          alt={songData.title} 
          className="w-full h-full rounded-lg object-cover shadow-lg bg-gray-800" 
        />
        <button 
          className={`absolute bottom-2 right-2 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-xl translate-y-2 group-hover:translate-y-0 z-10 hover:scale-105 transition-all duration-300 ${isCurrentSong ? 'opacity-100 bottom-3 translate-y-0' : 'opacity-0 group-hover:opacity-100 group-hover:bottom-3'}`}
          onClick={actions.onPlay}
        >
          <PlayIcon size={20} fill="black" className="ml-1 text-black" />
        </button>
      </div>
      
      <div className="flex-1 flex flex-col justify-end">
        <div 
          className={`font-bold truncate mb-1 text-left w-full ${isCurrentSong ? 'text-green-500' : 'text-white'}`}
          title={songData.title}
        >
          {songData.title}
        </div>
        <button 
          onClick={actions.onArtistClick} 
          disabled={!hasArtist}
          className={`text-gray-400 text-sm truncate text-left w-full ${hasArtist ? 'hover:text-white hover:underline' : ''}`}
        >
          {songData.subtitle}
        </button>
      </div>
    </div>
  );
};

export default SongCard;