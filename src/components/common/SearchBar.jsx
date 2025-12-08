import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Music, Mic2, Clock, ArrowRight, Album, ListMusic, Play } from 'lucide-react';
import { musicService } from '../../api/music';
import useDebounce from '../../hooks/useDebounce';
import { usePlayerStore } from '../../store/playerStore';
import toast from 'react-hot-toast';

/**
 * Componente SearchBar - Barra de búsqueda inteligente con resultados en tiempo real
 * 
 * Características principales:
 * - Búsqueda en tiempo real con debounce (300ms)
 * - Resultados categorizados (canciones, artistas, álbumes, playlists)
 * - Historial de búsquedas recientes (persistente en localStorage)
 * - Integración con reproductor para reproducir canciones directamente
 * - Navegación a páginas de detalles según tipo de resultado
 * - Interfaz de usuario moderna con efectos visuales
 * 
 * @component
 * @returns {JSX.Element} Componente de barra de búsqueda completo
 * 
 * @example
 * // Uso básico en un layout
 * <SearchBar />
 * 
 * @example
 * // El componente maneja automáticamente:
 * - Búsqueda mientras escribes
 * - Resultados con imágenes e información
 * - Reproducción de canciones al hacer clic
 * - Navegación a detalles de artistas/álbumes/playlists
 * - Persistencia de búsquedas recientes
 */
const SearchBar = () => {
  // =================== ESTADOS ===================
  
  /**
   * @state {string} query - Término de búsqueda actual
   */
  const [query, setQuery] = useState('');
  
  /**
   * @state {Object} results - Resultados de búsqueda categorizados
   * @property {Array} tracks - Lista de canciones encontradas
   * @property {Array} artists - Lista de artistas encontrados
   * @property {Array} albums - Lista de álbumes encontrados
   * @property {Array} playlists - Lista de playlists encontradas
   */
  const [results, setResults] = useState({ 
    tracks: [], 
    artists: [], 
    albums: [], 
    playlists: [] 
  });
  
  /**
   * @state {boolean} isLoading - Indica si está en proceso de búsqueda
   */
  const [isLoading, setIsLoading] = useState(false);
  
  /**
   * @state {boolean} showResults - Controla la visibilidad del panel de resultados
   */
  const [showResults, setShowResults] = useState(false);
  
  /**
   * @state {Array} recentSearches - Historial de búsquedas recientes (máx 5)
   */
  const [recentSearches, setRecentSearches] = useState([]);
  
  // =================== HOOKS Y REFERENCIAS ===================
  
  /**
   * @hook useNavigate - Para navegación programática
   */
  const navigate = useNavigate();
  
  /**
   * @ref searchRef - Referencia al contenedor principal para detectar clics externos
   */
  const searchRef = useRef(null);
  
  /**
   * @hook useDebounce - Debounce para optimizar búsquedas (300ms)
   */
  const debouncedQuery = useDebounce(query, 300);
  
  /**
   * @hook usePlayerStore - Acceso al store global del reproductor
   * @function startPlayback - Función para iniciar reproducción de canciones
   */
  const { startPlayback } = usePlayerStore();
  
  // =================== EFECTOS ===================
  
  /**
   * Efecto: Cargar búsquedas recientes desde localStorage al montar
   * @dependencies [] - Solo se ejecuta al montar el componente
   */
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) setRecentSearches(JSON.parse(saved));
  }, []);

  /**
   * Guarda un término de búsqueda en el historial reciente
   * @param {string} searchTerm - Término a guardar
   * @sideeffects
   * - Actualiza estado local de búsquedas recientes
   * - Persiste en localStorage (máximo 5 elementos)
   */
  const saveToRecent = (searchTerm) => {
    const updated = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  /**
   * Efecto: Realizar búsqueda cuando cambia el término debounced
   * @dependencies [debouncedQuery]
   * @sideeffects
   * - Llama al servicio de búsqueda de música
   * - Normaliza y estructura los resultados por categoría
   * - Actualiza el estado de resultados
   * - Maneja estados de carga y errores
   */
  useEffect(() => {
    const search = async () => {
      // Si no hay término de búsqueda, limpiar resultados
      if (!debouncedQuery.trim()) {
        setResults({ tracks: [], artists: [], albums: [], playlists: [] });
        return;
      }
      
      setIsLoading(true);
      try {
        // Realizar búsqueda en todas las categorías
        const data = await musicService.search(debouncedQuery, 'track,artist,album,playlist', 4);
        
        // Helper para normalizar IDs de diferentes fuentes
        const getBestId = (obj) => obj.spotify_id || obj.id || obj.artist_id || obj.album_id || obj.song_id;

        // Estructurar resultados por categoría con datos normalizados
        setResults({
          tracks: data.tracks?.results?.slice(0, 3).map(track => ({
            type: 'track',
            id: getBestId(track),
            title: track.title,
            subtitle: track.artist_name,
            image: track.album_cover,
            duration: track.duration,
            // Datos necesarios para reproducción
            uri: track.spotify_uri || `spotify:track:${getBestId(track)}`,
            data: track // Datos completos para el reproductor
          })) || [],
          
          artists: data.artists?.results?.slice(0, 3).map(artist => ({
            type: 'artist',
            id: getBestId(artist),
            title: artist.name,
            subtitle: 'Artista',
            image: artist.image_url,
            data: artist
          })) || [],
          
          albums: data.albums?.results?.slice(0, 2).map(album => ({
            type: 'album',
            id: getBestId(album),
            title: album.name,
            subtitle: `Álbum • ${album.release_year}`,
            image: album.image,
            data: album
          })) || [],
          
          playlists: data.playlists?.results?.slice(0, 2).map(playlist => ({
            type: 'playlist',
            id: getBestId(playlist),
            title: playlist.name,
            subtitle: `Playlist • ${playlist.owner}`,
            image: playlist.image_url,
            data: playlist
          })) || []
        });
      } catch (error) {
        console.error('Error en búsqueda:', error);
      } finally {
        setIsLoading(false);
      }
    };
    search();
  }, [debouncedQuery]);

  /**
   * Efecto: Cerrar resultados al hacer clic fuera del componente
   * @dependencies []
   * @sideeffects - Añade/remueve event listener para clics en documento
   */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // =================== MANEJADORES DE EVENTOS ===================

  /**
   * Maneja el clic en un resultado de búsqueda
   * @param {Object} result - Resultado seleccionado
   * @param {string} result.type - Tipo ('track', 'artist', 'album', 'playlist')
   * @param {string} result.id - ID del elemento
   * @param {string} result.title - Título del elemento
   * @param {string} result.subtitle - Subtítulo/información adicional
   * @param {string} result.image - URL de la imagen
   * @param {Object} result.data - Datos completos del elemento
   * @sideeffects
   * - Para canciones: Reproduce inmediatamente usando el store del reproductor
   * - Para otros tipos: Navega a la página de detalles correspondiente
   * - Guarda en historial reciente
   * - Cierra el panel de resultados
   * - Muestra notificaciones toast
   */
  const handleResultClick = (result) => {
    // Guardar en historial reciente
    saveToRecent(result.title);
    
    // Lógica específica por tipo de resultado
    if (result.type === 'track') {
      // Para canciones: Reproducir inmediatamente
      const trackToPlay = {
        ...result.data,
        id: result.id,
        uri: result.uri,
        title: result.title,
        artist: result.subtitle,
        image: result.image
      };
      
      // Reproducir solo esta canción (cola de 1 elemento)
      startPlayback([trackToPlay], 0);
      toast.success(`Reproduciendo: ${result.title}`);
      
      // Cerrar resultados después de reproducir
      setShowResults(false);
      return; 
    }

    // Para otros tipos: Navegar a página de detalles
    const pathMap = {
      artist: `/artist/${result.id}`,
      album: `/album/${result.id}`,
      playlist: `/playlist/${result.id}`
    };
    
    if (pathMap[result.type]) {
      navigate(pathMap[result.type]);
      setQuery('');
      setShowResults(false);
    }
  };

  /**
   * Maneja eventos de teclado en el input de búsqueda
   * @param {KeyboardEvent} e - Evento de teclado
   * @sideeffects
   * - Enter: Navega a página de búsqueda completa
   * - Guarda término en historial
   */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      saveToRecent(query);
      navigate(`/search?q=${encodeURIComponent(query)}`);
      setQuery('');
      setShowResults(false);
    }
  };

  /**
   * Limpia el término de búsqueda actual
   * @sideeffects
   * - Limpia input de búsqueda
   * - Limpia resultados
   * - Cierra panel de resultados
   */
  const handleClear = () => {
    setQuery('');
    setResults({ tracks: [], artists: [], albums: [], playlists: [] });
    setShowResults(false);
  };

  // =================== CÁLCULOS DERIVADOS ===================

  /**
   * @const {number} totalResults - Total de resultados en todas las categorías
   */
  const totalResults = results.tracks.length + results.artists.length + 
                       results.albums.length + results.playlists.length;

  // =================== RENDERIZADO DE RESULTADOS ===================

  /**
   * Renderiza un elemento individual de resultado
   * @param {Object} result - Datos del resultado a renderizar
   * @returns {JSX.Element} Elemento de resultado renderizado
   */
  const renderResultItem = (result) => (
    <button
      key={`${result.type}-${result.id}`}
      onClick={() => handleResultClick(result)}
      className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 transition-colors text-left group"
    >
      {/* Contenedor de imagen/icono */}
      <div className="w-12 h-12 rounded-md bg-white/5 flex items-center justify-center overflow-hidden flex-shrink-0 relative">
        {result.image ? (
          <img src={result.image} alt={result.title} className="w-full h-full object-cover" />
        ) : (
          // Íconos por defecto según tipo
          <>
            {result.type === 'track' && <Music size={20} className="text-gray-400" />}
            {result.type === 'artist' && <Mic2 size={20} className="text-gray-400" />}
            {result.type === 'album' && <Album size={20} className="text-gray-400" />}
            {result.type === 'playlist' && <ListMusic size={20} className="text-gray-400" />}
          </>
        )}
        
        {/* Overlay de reproducción solo para canciones */}
        {result.type === 'track' && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Play size={20} className="text-white fill-white" />
          </div>
        )}
      </div>
      
      {/* Información de texto */}
      <div className="flex-1 min-w-0">
        <div className="font-medium text-white truncate">{result.title}</div>
        <div className="text-sm text-gray-400 truncate">{result.subtitle}</div>
      </div>
      
      {/* Indicador de tipo y acción */}
      <div className="flex items-center gap-2">
        <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-gray-400">
          {result.type === 'track' ? 'Canción' : 
           result.type === 'artist' ? 'Artista' : 
           result.type === 'album' ? 'Álbum' : 'Playlist'}
        </span>
        
        {/* Flecha para navegables, omitida para canciones */}
        {result.type === 'track' ? null : (
           <ArrowRight size={16} className="text-gray-400 group-hover:text-white transition-colors opacity-0 group-hover:opacity-100" />
        )}
      </div>
    </button>
  );

  // =================== RENDERIZADO PRINCIPAL ===================

  return (
    <div className="relative w-full max-w-xl" ref={searchRef}>
      {/* Barra de búsqueda principal */}
      <div className="relative">
        {/* Ícono de búsqueda o spinner de carga */}
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Search size={20} />
          )}
        </div>
        
        {/* Input de búsqueda */}
        <input
          type="text"
          value={query}
          onChange={(e) => { 
            setQuery(e.target.value); 
            setShowResults(true); 
          }}
          onFocus={() => setShowResults(true)}
          onKeyDown={handleKeyDown}
          placeholder="¿Qué quieres escuchar?"
          className="w-full pl-10 pr-10 py-3 bg-white/10 text-white placeholder-gray-400 rounded-full border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all hover:bg-white/15"
        />
        
        {/* Botón para limpiar búsqueda */}
        {query && (
          <button 
            onClick={handleClear} 
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
            aria-label="Limpiar búsqueda"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Panel de resultados */}
      {showResults && (query.trim() || recentSearches.length > 0) && (
        <div className="absolute top-full mt-2 w-full bg-[#151525] border border-white/10 rounded-xl shadow-2xl z-50 max-h-[70vh] overflow-y-auto">
          
          {/* Resultados de búsqueda actual */}
          {query.trim() && totalResults > 0 && (
            <div className="p-4">
              <h3 className="text-sm font-bold text-gray-400 uppercase mb-3">
                Resultados para "{query}"
              </h3>
              
              {/* Sección de canciones */}
              {results.tracks.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-gray-500 mb-2">Canciones</h4>
                  <div className="space-y-2">{results.tracks.map(renderResultItem)}</div>
                </div>
              )}
              
              {/* Sección de artistas */}
              {results.artists.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-gray-500 mb-2">Artistas</h4>
                  <div className="space-y-2">{results.artists.map(renderResultItem)}</div>
                </div>
              )}
              
              {/* Sección de álbumes */}
              {results.albums.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-gray-500 mb-2">Álbumes</h4>
                  <div className="space-y-2">{results.albums.map(renderResultItem)}</div>
                </div>
              )}
              
              {/* Sección de playlists */}
              {results.playlists.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-gray-500 mb-2">Playlists</h4>
                  <div className="space-y-2">{results.playlists.map(renderResultItem)}</div>
                </div>
              )}
            </div>
          )}

          {/* Historial de búsquedas recientes */}
          {recentSearches.length > 0 && totalResults === 0 && !query && (
            <div className="p-4">
              <h3 className="text-sm font-bold text-gray-400 uppercase mb-3">Recientes</h3>
              <div className="space-y-2">
                {recentSearches.map((search, index) => (
                  <button
                    key={index}
                    onClick={() => { 
                      setQuery(search); 
                      saveToRecent(search); 
                    }}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 transition-colors text-left"
                  >
                    <Clock size={16} className="text-gray-400" />
                    <span className="text-white">{search}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Enlace para ver todos los resultados */}
          {query.trim() && totalResults > 0 && (
            <div className="p-4 border-t border-white/10">
              <button
                onClick={() => {
                  saveToRecent(query);
                  navigate(`/search?q=${encodeURIComponent(query)}`);
                  setShowResults(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 rounded-lg font-medium transition-colors border border-purple-500/20"
              >
                <Search size={16} />
                Ver todos los resultados
              </button>
            </div>
          )}

          {/* Estado sin resultados */}
          {query.trim() && totalResults === 0 && !isLoading && (
            <div className="p-8 text-center">
              <Music size={48} className="mx-auto text-gray-600 mb-3" />
              <p className="text-gray-400">No se encontraron resultados</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;