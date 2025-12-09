import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Library, Music4, ListMusic, Plus, Search, Mic2, X, ListFilter, MessageSquare } from 'lucide-react'; // <-- Agregué MessageSquare
import { useLibraryData } from '../../hooks/useLibraryData';
import HighlightedText from '../common/HighlightedText';
import DropdownMenu from '../common/DropdownMenu';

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

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (searchQuery && !isSearchOpen) setIsSearchOpen(true);
  }, [searchQuery]);

  const handleLibraryClick = () => {
    resetFilter();
    setSearchQuery('');
    navigate('/library');
  };

  const handleForumClick = () => {
    navigate('/forum');
  };

  const handleItemNavigation = (item) => {
    const artistData = item.artist || item;
    const navigationId = 
      item.spotify_id ||        
      artistData.spotify_id ||  
      item.provider_id ||       
      artistData.artist_id ||   
      item.id ||                
      artistData.id ||          
      item.safeId;              
    
    const type = item.type || item.uiType; 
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

  const isItemActive = (item) => {
    const currentPath = location.pathname.replace(/\/$/, "");
    const pathParts = currentPath.split('/');
    const urlId = pathParts[pathParts.length - 1];
    
    if (!urlId) return false;
    
    const artistData = item.artist || item;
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
    return itemNavigationId === urlId;
  };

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

  const currentSortLabel = sortOptions.find(opt => opt.value === sortOption)?.label || 'Recientes';

  // Verificar si estamos en la ruta del foro para resaltar el botón
  const isForumActive = location.pathname === '/forum';

  return (
    <aside className="w-full h-full bg-surface rounded-lg text-gray-300 flex flex-col overflow-hidden select-none">
      
      {/* HEADER */}
      <div className="p-5 pb-3 flex-shrink-0 shadow-sm z-10">
        
        {/* BOTÓN BIBLIOTECA */}
        <div className="flex items-center justify-between mb-2">
          <button 
            onClick={handleLibraryClick}
            className="flex items-center gap-3 hover:text-white transition-colors group outline-none"
          >
            <Library size={24} className="text-gray-400 group-hover:text-white transition-colors" />
            <span className="font-bold text-[15px]">Tu biblioteca</span>
          </button>
          
          <button className="p-2 hover:bg-white/10 rounded-full hover:text-white transition-all">
            <Plus size={18} />
          </button>
        </div>

        {/* --- NUEVO BOTÓN FORO --- */}
        <div className="flex items-center justify-between mb-4">
          <button 
            onClick={handleForumClick}
            className={`flex items-center gap-3 transition-colors group outline-none ${isForumActive ? 'text-green-500' : 'hover:text-white'}`}
          >
            <MessageSquare size={24} className={`${isForumActive ? 'text-green-500' : 'text-gray-400 group-hover:text-white'} transition-colors`} />
            <span className="font-bold text-[15px]">Comunidad</span>
          </button>
        </div>
        {/* ------------------------ */}

        {/* FILTROS */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {activeFilter && (
             <button onClick={resetFilter} className="bg-[#2a2a2a] hover:bg-[#3a3a3a] text-white p-1.5 rounded-full transition-all flex-shrink-0 animate-fade-in">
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