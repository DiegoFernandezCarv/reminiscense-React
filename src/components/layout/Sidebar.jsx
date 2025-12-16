import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Library, Music4, ListMusic, Plus, Search, Mic2, X, ListFilter, MessageSquare  } from 'lucide-react';
import { useLibraryData } from '../../hooks/useLibraryData';
import HighlightedText from '../common/HighlightedText';
import DropdownMenu from '../common/DropdownMenu';

/**
 * Componente Sidebar (Barra Lateral)
 * 
 * Gestiona la navegación y visualización de la biblioteca del usuario.
 * Muestra artistas, playlists y álbumes con filtrado, búsqueda y ordenamiento.
 * 
 * Funcionalidades principales:
 * - Filtrado por tipo (Playlists/Artistas)
 * - Búsqueda en tiempo real
 * - Ordenamiento (Recientes, Alfabético, por Creador, por Fecha)
 * - Navegación con IDs externos (Spotify) priorizados sobre IDs locales
 * - Resaltado visual del item activo basado en la URL actual
 * 
 * Manejo especial de estructuras de datos:
 * - Items normales: { spotify_id, id, type, uiTitle, ... }
 * - Items de favoritos: { artist: { spotify_id, artist_id, ... }, ... }
 * 
 * @component
 */
const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [sortOption, setSortOption] = useState('recents'); 

  const { 
    displayedItems, 
    activeFilter, 
    toggleFilter, 
    resetFilter, 
    isLoading,
    searchQuery,
    setSearchQuery
  } = useLibraryData();

  // Auto-focus en input de búsqueda cuando se abre
  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  }, [isSearchOpen]);

  // Abrir búsqueda si hay query activa
  useEffect(() => {
    if (searchQuery && !isSearchOpen) setIsSearchOpen(true);
  }, [searchQuery]);

  const handleLibraryClick = () => {
    resetFilter();
    setSearchQuery('');
    navigate('/library');
  };

  /**
   * Maneja la navegación al hacer clic en un item del Sidebar
   * 
   * @param {Object} item - Item de la biblioteca (artista, playlist o álbum)
   * 
   * Estructura de items esperada:
   * - Items normales: { spotify_id, id, type, ... }
   * - Items de favoritos: { artist: { spotify_id, artist_id, ... }, type, ... }
   * 
   * Prioridad de IDs para navegación:
   * 1. spotify_id (nivel raíz o dentro de .artist)
   * 2. provider_id 
   * 3. artist_id (para artistas anidados)
   * 4. id (IDs locales de BD)
   * 5. safeId (fallback temporal)
   */
  const handleItemNavigation = (item) => {
    // Extraer datos del artista si vienen en estructura anidada (favoritos)
    const artistData = item.artist || item;
    
    // Buscar ID válido con orden de prioridad
    const navigationId = 
      item.spotify_id ||        // ID de Spotify en nivel raíz
      artistData.spotify_id ||  // ID de Spotify en objeto anidado
      item.provider_id ||       // ID de proveedor externo
      artistData.artist_id ||   // ID de artista en objeto anidado
      item.id ||                // ID local de base de datos
      artistData.id ||          // ID local en objeto anidado
      item.safeId;              // ID temporal generado como fallback
    
    // Determinar tipo de contenido
    const type = item.type || item.uiType; 

    // Construir ruta de navegación
    let targetPath = '';
    
    if (type === 'artist') {
      targetPath = `/artist/${navigationId}`;
    } else if (type === 'playlist') {
      targetPath = `/playlist/${navigationId}`;
    } else if (type === 'album') {
      targetPath = `/album/${navigationId}`;
    } else {
      targetPath = item.uiPath || `/library`;
    }

    if (targetPath) {
      navigate(targetPath);
    }
  };

  /**
   * Determina si un item está activo basándose en la URL actual
   * 
   * @param {Object} item - Item de la biblioteca
   * @returns {boolean} - true si el item corresponde a la página actual
   * 
   * Compara el ID del item con el ID en la URL actual.
   * Maneja estructuras anidadas (favoritos) buscando IDs en ambos niveles.
   * 
   * Ejemplos de URLs válidas:
   * - /artist/6f7UIM59MQy6y0bJmQcRNe (Spotify ID)
   * - /playlist/37i9dQZF1DX... (Playlist ID)
   * - /album/3KyVcddATClQKIdtaap4bV (Album ID)
   */
  const isItemActive = (item) => {
    const currentPath = location.pathname.replace(/\/$/, "");
    const type = item.type || item.uiType;
    
    // Validar que estamos en la ruta del tipo correcto
    if (type === 'artist' && !currentPath.startsWith('/artist/')) return false;
    if (type === 'playlist' && !currentPath.startsWith('/playlist/')) return false;
    if (type === 'album' && !currentPath.startsWith('/album/')) return false;
    
    // Extraer el ID de la URL actual (último segmento)
    const pathParts = currentPath.split('/');
    const urlId = pathParts[pathParts.length - 1];
    
    if (!urlId) return false;
    
    // Extraer datos anidados si existen (caso de favoritos)
    const artistData = item.artist || item;
    
    // Obtener el ID que se usaría para navegación (misma lógica que handleItemNavigation)
    const itemNavigationId = String(
      item.spotify_id || 
      artistData.spotify_id ||
      item.provider_id || 
      artistData.artist_id ||
      item.id || 
      artistData.id ||
      item.safeId || 
      ''
    );
    
    // Comparación estricta: el item está activo solo si su ID coincide exactamente
    return itemNavigationId === urlId;
  };

  /**
   * Ordena los items según la opción seleccionada
   * 
   * Opciones disponibles:
   * - recents: Orden original (sin modificar)
   * - alphabetical: Orden alfabético por título
   * - creator: Orden alfabético por creador/subtítulo
   * - added: Orden por fecha de agregado (más reciente primero)
   * 
   * @returns {Array} Items ordenados según la opción activa
   */
  const getSortedItems = () => {
    if (!displayedItems) return [];
    const items = [...displayedItems];

    switch (sortOption) {
      case 'alphabetical':
        return items.sort((a, b) => (a.uiTitle || '').localeCompare(b.uiTitle || ''));
      case 'creator':
        return items.sort((a, b) => (a.uiSubtitle || '').localeCompare(b.uiSubtitle || ''));
      case 'added':
        return items.sort((a, b) => {
           const dateA = new Date(a.added_at || 0).getTime();
           const dateB = new Date(b.added_at || 0).getTime();
           // Si no hay fecha, usar ID como proxy de antigüedad
           if (dateA === dateB) return (b.id || 0) - (a.id || 0);
           return dateB - dateA; 
        });
      case 'recents':
      default:
        return items;
    }
  };

  const sortedItems = getSortedItems();

  const sortOptions = [
    { label: 'Recientes', value: 'recents' },
    { label: 'Agregado recientemente', value: 'added' },
    { label: 'Alfabéticamente', value: 'alphabetical' },
    { label: 'Creador', value: 'creator' },
  ];

  const handleForumClick = () => {
    navigate('/forum');
  };

  const isForumActive = location.pathname === '/forum';
  const isBibliotecaActive = location.pathname === '/library';

  const currentSortLabel = sortOptions.find(opt => opt.value === sortOption)?.label || 'Recientes';

  return (
    <aside className="w-full h-full bg-surface rounded-lg text-gray-300 flex flex-col overflow-hidden select-none">
      
      {/* HEADER */}
      <div className="p-5 pb-3 flex-shrink-0 shadow-sm z-10">
        <div>
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={handleLibraryClick}
              className={`flex items-center gap-3 transition-colors group outline-none ${isBibliotecaActive ? 'text-purple-500' : 'hover:text-white'}`}
            >
              <Library 
                size={24} 
                className={`${isBibliotecaActive ? 'text-purple-500' : 'text-gray-400 group-hover:text-white'} transition-colors`} 
              />
              <span className="font-bold text-[15px]">Tu biblioteca</span>
            </button>
          </div>
        </div>


        {/* --- BOTÓN FORO --- */}
        <div className="flex items-center justify-between mb-4">
          <button 
            onClick={handleForumClick}
            className={`flex items-center gap-3 transition-colors group outline-none ${isForumActive ? 'text-purple-500' : 'hover:text-white'}`}
          >
            <MessageSquare size={24} className={`${isForumActive ? 'text-purple-500' : 'text-gray-400 group-hover:text-white'} transition-colors`} />
            <span className="font-bold text-[15px]">Comunidad</span>
          </button>
        </div>

        {/* FILTROS */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {activeFilter && (
             <button onClick={resetFilter} className="bg-[#090139] hover:bg-[#3a3a3a] text-white p-1.5 rounded-full transition-all flex-shrink-0 animate-fade-in">
               <X size={16} />
             </button>
          )}
          <button 
            onClick={() => toggleFilter('playlists')}
            className={`text-xs font-medium px-3 py-1.5 rounded-full transition-all whitespace-nowrap border border-transparent 
              ${activeFilter === 'playlists' ? 'bg-white text-black scale-105' : 'bg-white/10 hover:bg-white/20 text-white'}`}
          >
            Playlists
          </button>
          <button 
            onClick={() => toggleFilter('artists')}
            className={`text-xs font-medium px-3 py-1.5 rounded-full transition-all whitespace-nowrap border border-transparent 
              ${activeFilter === 'artists' ? 'bg-white text-black scale-105' : 'bg-white/10 hover:bg-white/20 text-white'}`}
          >
            Artistas
          </button>
        </div>
      </div>
      
      {/* BÚSQUEDA Y ORDEN */}
      <div className="px-3 py-2 flex-shrink-0 min-h-[52px] flex items-center relative z-20">
        {isSearchOpen ? (
          <div className="flex items-center gap-2 w-full animate-fade-in bg-[#2a2a2a] rounded-md px-2 py-1.5 shadow-inner">
             <Search size={16} className="text-gray-400" />
             <input 
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar en tu biblioteca"
                className="bg-transparent border-none outline-none text-xs text-white placeholder-gray-400 flex-1 min-w-0"
                autoFocus
             />
             <button onClick={() => { setSearchQuery(''); setIsSearchOpen(false); }} className="text-gray-400 hover:text-white p-1">
                <X size={16} />
             </button>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full animate-fade-in">
            <button onClick={() => setIsSearchOpen(true)} className="hover:bg-white/10 p-2 rounded-full transition-all hover:text-white text-gray-400">
              <Search size={16} />
            </button>
            <div className="relative">
              <button onClick={() => setIsSortMenuOpen(!isSortMenuOpen)} className="flex items-center gap-1.5 hover:text-white hover:bg-white/10 px-2 py-1 rounded-md transition-all text-xs font-medium text-gray-400 select-none">
                <span>{currentSortLabel}</span>
                <ListFilter size={16} />
              </button>
              <DropdownMenu 
                isOpen={isSortMenuOpen}
                onClose={() => setIsSortMenuOpen(false)}
                options={sortOptions}
                selectedValue={sortOption}
                onSelect={setSortOption}
                title="Clasificar por"
              />
            </div>
          </div>
        )}
      </div>

      {/* LISTA DE ÍTEMS */}
      <div className="flex-1 overflow-y-auto px-2 min-h-0 custom-scrollbar">
        {isLoading ? (
          <div className="flex justify-center items-center py-10">
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
          </div>
        ) : sortedItems.length > 0 ? (
          <ul className="flex flex-col pb-4 space-y-1">
            {sortedItems.map((item) => {
              const isActive = isItemActive(item);
              const imgShapeClass = item.uiType === 'artist' ? 'rounded-full' : 'rounded-md';
              const uniqueKey = item.spotify_id || item.id || item.safeId || Math.random();

              return (
                <li key={uniqueKey}>
                  <div
                    onClick={() => handleItemNavigation(item)}
                    role="button"
                    tabIndex={0}
                    className={`
                      group flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors duration-200
                      ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}
                    `}
                  >
                    <div className={`w-12 h-12 flex-shrink-0 ${imgShapeClass} overflow-hidden flex items-center justify-center shadow-lg bg-[#282828]`}>
                      {item.uiImage ? (
                        <img 
                          src={item.uiImage} 
                          alt={item.uiTitle} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          loading="lazy"
                        />
                      ) : (
                        <div className="text-gray-500">
                           {item.uiType === 'artist' ? <Mic2 size={20}/> : <Music4 size={20}/>}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col flex-1 min-w-0 justify-center">
                      <span className={`truncate text-[14px] font-medium transition-colors ${isActive ? 'text-green-500' : 'text-gray-100 group-hover:text-white'}`}>
                        <HighlightedText text={item.uiTitle} highlight={searchQuery} />
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 group-hover:text-gray-300">
                        {item.uiType === 'playlist' && <ListMusic size={12} className="flex-shrink-0" />}
                        <span className="truncate">
                           {item.uiSubtitle || (item.uiType === 'artist' ? 'Artista' : 'Playlist')}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center h-40 text-center px-4 opacity-70">
             {searchQuery ? (
                <>
                    <p className="mb-2 font-bold text-white text-sm">No se encontró "{searchQuery}"</p>
                    <p className="text-xs text-gray-400">Intenta con otra palabra clave.</p>
                </>
             ) : (
                <>
                    <p className="mb-2 font-bold text-white text-sm">Biblioteca vacía</p>
                    {activeFilter && (
                      <button onClick={resetFilter} className="text-xs text-green-400 hover:underline">
                        Quitar filtros
                      </button>
                    )}
                </>
             )}
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;