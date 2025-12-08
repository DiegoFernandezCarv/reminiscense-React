import React, { useState, useEffect } from 'react';
import { useLibraryData } from '../../hooks/useLibraryData';
import { musicService } from '../../api/music';
import { X, Check, Plus, Minus, Loader, Music } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * PlaylistMenu Mejorado - Menú para gestionar playlists con indicadores visuales
 * 
 * Características:
 * - Muestra en qué playlists está la canción (checkbox pre-marcado)
 * - Modo dual: Agregar (verde) / Quitar (rojo)
 * - Feedback visual inmediato con colores según acción
 */
const PlaylistMenu = ({ songId, songTitle, onClose }) => {
  const { playlists, isLoading: loadingPlaylists } = useLibraryData();
  const [selectedForAdd, setSelectedForAdd] = useState([]); // Playlists a agregar
  const [selectedForRemove, setSelectedForRemove] = useState([]); // Playlists a quitar
  const [currentPlaylists, setCurrentPlaylists] = useState([]); // Playlists donde YA está
  const [mode, setMode] = useState('add');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingCurrent, setIsLoadingCurrent] = useState(true);


  useEffect(() => {
    const fetchCurrentPlaylists = async () => {
      try {
        setIsLoadingCurrent(true);
        const data = await musicService.getSongPlaylists(songId);
        setCurrentPlaylists(data.playlist_ids || []);
      } catch (error) {
        console.error('Error cargando playlists actuales:', error);
      } finally {
        setIsLoadingCurrent(false);
      }
    };

    fetchCurrentPlaylists();
  }, [songId]);

  // Verificar si una playlist contiene la canción
  const isInPlaylist = (playlistId) => currentPlaylists.includes(playlistId);

  // Verificar si está seleccionada para agregar
  const isSelectedForAdd = (playlistId) => selectedForAdd.includes(playlistId);

  // Verificar si está seleccionada para quitar
  const isSelectedForRemove = (playlistId) => selectedForRemove.includes(playlistId);

  // Toggle inteligente según el modo y estado actual
  const handleToggle = (playlistId) => {
    const inPlaylist = isInPlaylist(playlistId);

    if (mode === 'add') {
      // MODO AGREGAR
      if (inPlaylist) {
        // Si ya está en la playlist, cambiar automáticamente a modo "Quitar"
        toast('Esta canción ya está en esa playlist. Cambia a modo "Quitar"', { 
          icon: 'ℹ️',
          duration: 2000 
        });
        return;
      }
      
      // Toggle para agregar
      setSelectedForAdd(prev => 
        prev.includes(playlistId)
          ? prev.filter(id => id !== playlistId)
          : [...prev, playlistId]
      );
      
    } else {
      // MODO QUITAR
      if (!inPlaylist) {
        // Si NO está en la playlist, no se puede quitar
        toast('Esta canción no está en esa playlist', { 
          icon: 'ℹ️',
          duration: 2000 
        });
        return;
      }
      
      // Toggle para quitar (color rojo como advertencia)
      setSelectedForRemove(prev => 
        prev.includes(playlistId)
          ? prev.filter(id => id !== playlistId)
          : [...prev, playlistId]
      );
    }
  };

  // Cambiar modo y limpiar selecciones
  const handleModeChange = (newMode) => {
    setMode(newMode);
    setSelectedForAdd([]);
    setSelectedForRemove([]);
  };

  // Ejecutar acción
  const handleAccept = async () => {
    const selectedList = mode === 'add' ? selectedForAdd : selectedForRemove;
    
    if (selectedList.length === 0) {
      toast.error('Selecciona al menos una playlist');
      return;
    }

    setIsSubmitting(true);
    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    try {
      await Promise.all(selectedList.map(async (playlistId) => {
        try {
          if (mode === 'add') {
            await musicService.addSongToPlaylist(playlistId, songId);
            // Actualizar estado local
            setCurrentPlaylists(prev => [...prev, playlistId]);
          } else {
            await musicService.removeSongFromPlaylist(playlistId, songId);
            // Actualizar estado local
            setCurrentPlaylists(prev => prev.filter(id => id !== playlistId));
          }
          successCount++;
        } catch (error) {
          console.error(error);
          errorCount++;
          errors.push(error.response?.data?.error || 'Error desconocido');
        }
      }));

      // Feedback específico
      if (successCount > 0) {
        const playlistNames = playlists
          .filter(p => selectedList.includes(p.safeId))
          .map(p => p.uiTitle)
          .join(', ');
        
        toast.success(
          mode === 'add' 
            ? `✅ Agregada a: ${playlistNames}` 
            : `🗑️ Eliminada de: ${playlistNames}`,
          { duration: 4000 }
        );
      }
      
      if (errorCount > 0) {
        const uniqueErrors = [...new Set(errors)];
        toast.error(uniqueErrors[0] || 'Algunas operaciones fallaron', { duration: 5000 });
      }

      // Limpiar selección
      setSelectedForAdd([]);
      setSelectedForRemove([]);
      
      // Cerrar menú después de 1 segundo
      setTimeout(() => onClose(), 1000);
      
    } catch (error) {
      toast.error('Error al procesar la solicitud');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = loadingPlaylists || isLoadingCurrent;
  const selectedCount = mode === 'add' ? selectedForAdd.length : selectedForRemove.length;

  return (
    <div 
      className="absolute right-0 bottom-full mb-2 w-80 bg-gradient-to-br from-[#1e1e2e] to-[#161620] border border-purple-500/20 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Encabezado */}
      <div className="p-4 border-b border-white/10 bg-gradient-to-r from-purple-600/10 to-pink-600/10">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-purple-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Music size={12} />
              <span>Gestionar Playlists</span>
            </div>
            <h3 className="text-white font-semibold text-sm truncate" title={songTitle}>
              {songTitle}
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Selector de Modo */}
      <div className="p-3">
        <div className="flex p-1 bg-black/30 rounded-xl overflow-hidden">
          <button
            onClick={() => handleModeChange('add')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all duration-200 ${
              mode === 'add' 
                ? 'bg-gradient-to-r from-green-600 to-green-500 text-white shadow-lg shadow-green-500/30 scale-105' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Plus size={14} strokeWidth={3} />
            <span>Agregar</span>
          </button>
          <button
            onClick={() => handleModeChange('remove')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all duration-200 ${
              mode === 'remove' 
                ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg shadow-red-500/30 scale-105' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Minus size={14} strokeWidth={3} />
            <span>Quitar</span>
          </button>
        </div>
      </div>

      {/* Lista de Playlists */}
      <div className="max-h-64 overflow-y-auto px-3 pb-3 custom-scrollbar">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-8 gap-2">
            <Loader size={24} className="animate-spin text-purple-500"/>
            <span className="text-xs text-gray-400">Cargando playlists...</span>
          </div>
        ) : playlists.length > 0 ? (
          <ul className="space-y-1">
            {playlists.map((playlist) => {
              const inPlaylist = isInPlaylist(playlist.safeId);
              const isSelectedAdd = isSelectedForAdd(playlist.safeId);
              const isSelectedRemove = isSelectedForRemove(playlist.safeId);
              const isSelected = mode === 'add' ? isSelectedAdd : isSelectedRemove;
              
              // Determinar si está marcado (checkeado)
              const isChecked = mode === 'add' 
                ? (inPlaylist || isSelectedAdd) // Marcado si ya está O si está seleccionado para agregar
                : (inPlaylist && !isSelectedRemove); // Desmarcado si está seleccionado para quitar
              
              // Color del borde y fondo según modo y selección
              let itemClass = 'hover:bg-white/5 border border-transparent';
              
              if (mode === 'add' && isSelectedAdd) {
                itemClass = 'bg-gradient-to-r from-green-500/20 to-green-600/10 border border-green-500/30 shadow-lg';
              } else if (mode === 'remove' && isSelectedRemove) {
                itemClass = 'bg-gradient-to-r from-red-500/20 to-red-600/10 border border-red-500/30 shadow-lg';
              } else if (inPlaylist) {
                itemClass = 'bg-purple-500/5 border border-purple-500/20';
              }
              
              return (
                <li 
                  key={playlist.safeId}
                  onClick={() => handleToggle(playlist.safeId)}
                  className={`
                    group relative flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200
                    ${itemClass}
                  `}
                >
                  {/* Checkbox personalizado */}
                  <div className={`
                    relative w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200
                    ${isChecked
                      ? (mode === 'remove' && isSelectedRemove)
                        ? 'bg-red-500 border-red-500 shadow-red-500/50 shadow-md' // Rojo si está por quitar
                        : 'bg-purple-500 border-purple-500 shadow-purple-500/50 shadow-md' // Morado si ya está
                      : isSelectedAdd
                        ? 'bg-green-500 border-green-500 shadow-green-500/50 shadow-md' // Verde si está por agregar
                        : 'border-gray-500 group-hover:border-gray-400' // Gris por defecto
                    }
                  `}>
                    {isChecked && (
                      <Check size={14} className="text-white" strokeWidth={3} />
                    )}
                  </div>

                  {/* Info de la playlist */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`
                        text-sm font-medium truncate transition-colors
                        ${isSelected ? 'text-white' : inPlaylist ? 'text-purple-300' : 'text-gray-300 group-hover:text-white'}
                      `}>
                        {playlist.uiTitle}
                      </span>
                      
                      {/* Badge: Ya está en playlist */}
                      {inPlaylist && !isSelectedRemove && (
                        <span className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded-full text-[10px] font-bold text-purple-300 flex items-center gap-1">
                          <Check size={10} />
                          En lista
                        </span>
                      )}

                      {/* Badge: Se va a quitar (advertencia) */}
                      {mode === 'remove' && isSelectedRemove && (
                        <span className="px-2 py-0.5 bg-red-500/30 border border-red-500/50 rounded-full text-[10px] font-bold text-red-300 flex items-center gap-1 animate-pulse">
                          <Minus size={10} />
                          Se quitará
                        </span>
                      )}

                      {/* Badge: Se va a agregar */}
                      {mode === 'add' && isSelectedAdd && !inPlaylist && (
                        <span className="px-2 py-0.5 bg-green-500/30 border border-green-500/50 rounded-full text-[10px] font-bold text-green-300 flex items-center gap-1">
                          <Plus size={10} />
                          Se agregará
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 gap-2">
            <Music size={32} className="text-gray-600" />
            <p className="text-xs text-gray-500 text-center">
              No tienes playlists creadas
            </p>
          </div>
        )}
      </div>

      {/* Botones de Acción */}
      <div className="p-3 border-t border-white/10 bg-black/20 flex gap-2">
        <button 
          onClick={onClose}
          disabled={isSubmitting}
          className="flex-1 py-2.5 text-sm font-bold text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button 
          onClick={handleAccept}
          disabled={isSubmitting || selectedCount === 0}
          className={`
            flex-1 py-2.5 text-sm font-bold text-white rounded-xl transition-all duration-200 flex items-center justify-center gap-2
            disabled:opacity-40 disabled:cursor-not-allowed
            ${mode === 'add' 
              ? 'bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-lg shadow-green-500/30' 
              : 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 shadow-lg shadow-red-500/30'
            }
            ${selectedCount > 0 && !isSubmitting ? 'scale-105' : ''}
          `}
        >
          {isSubmitting ? (
            <>
              <Loader size={14} className="animate-spin" />
              <span>Procesando...</span>
            </>
          ) : (
            <>
              {mode === 'add' ? <Plus size={14} /> : <Minus size={14} />}
              <span>
                {mode === 'add' ? 'Agregar' : 'Quitar'}
                {selectedCount > 0 && ` (${selectedCount})`}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PlaylistMenu;