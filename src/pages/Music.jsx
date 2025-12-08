import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useQuery } from '@tanstack/react-query';
import { musicService } from '../api/music';
import { useLibraryData } from '../hooks/useLibraryData';
import ArtistCard from '../components/music/ArtistCard';
import SongCard from '../components/music/SongCard';
import Loader from '../components/common/Loader';
import { Play } from 'lucide-react';
import { useCardPlayback } from '../hooks/useCardPlayback';

/**
 * Página de Música - Dashboard principal de contenido musical
 * 
 * Características principales:
 * - Vista unificada de contenido musical personalizado
 * - Tres secciones principales: Playlists, Artistas, Recientes
 * - Navegación rápida a todas las secciones de música
 * - Reproducción directa desde cards y mini-cards
 * - Integración con múltiples fuentes de datos (biblioteca, API)
 * - Diseño responsive con secciones claramente separadas
 * 
 * @component
 * @returns {JSX.Element} Página de música completa
 * 
 * @example
 * // Navegación a la página
 * navigate('/music');
 * 
 * @routing
 * - Path: `/music`
 * 
 * @sections
 * 1. "Buenos días" - Playlists personales
 * 2. "Creado para ti" - Artistas recomendados
 * 3. "Vuelve a tu música" - Historial reciente
 * 
 * @features
 * - Navegación superior con filtros de sección
 * - Mini-cards para playlists con reproducción rápida
 * - Grid de artistas con navegación a perfiles
 * - Lista condensada de reproducciones recientes
 * - Estados de carga unificados
 * - Normalización robusta de datos de diferentes APIs
 */
const MusicPage = () => {
  const navigate = useNavigate();
  
  // ========== CONFIGURACIÓN DE NAVEGACIÓN ==========
  
  /**
   * Filtros de navegación superior
   * Permite alternar entre las secciones principales de la aplicación
   * 
   * @type {Array<Object>}
   * @property {string} label - Texto visible del filtro
   * @property {string} path - Ruta de destino
   * @property {boolean} isActive - Estado activo actual
   */
  const navFilters = [
    { label: 'Todo', path: '/', isActive: false },
    { label: 'Música', path: '/music', isActive: true },
    { label: 'Foro', path: '/forum', isActive: false }
  ];

  // ========== CONSULTAS DE DATOS ==========
  
  /**
   * A. Playlists personales desde hook de biblioteca
   * @property {Array} playlists - Lista de playlists del usuario
   * @property {boolean} loadingLib - Estado de carga
   */
  const { playlists, isLoading: loadingLib } = useLibraryData();
  
  /**
   * B. Artistas recomendados (top artistas del usuario)
   * Consulta a la API para obtener artistas más escuchados
   * @property {Array} data - Artistas ordenados por frecuencia
   * @property {boolean} loadingArtists - Estado de carga
   */
  const { data: topArtistsData, isLoading: loadingArtists } = useQuery({
    queryKey: ['top-artists-home'],
    queryFn: () => musicService.getTopItems('artists', 'short_term', 5),
  });

  /**
   * C. Canciones reproducidas recientemente
   * Historial de reproducción del usuario
   * @property {Array} data - Canciones reproducidas recientemente
   * @property {boolean} loadingRecent - Estado de carga
   */
  const { data: recentTracksData, isLoading: loadingRecent } = useQuery({
    queryKey: ['recent-tracks-home'],
    queryFn: () => musicService.getRecentlyPlayed(10),
  });

  /**
   * Hook para reproducción rápida desde cards
   * Proporciona funcionalidad de play en un solo clic
   */
  const { handlePlay: playCard } = useCardPlayback();

  // ========== NORMALIZACIÓN DE DATOS ==========
  
  /**
   * Normaliza datos de artistas de diferentes formatos de respuesta
   * Spotify puede devolver { items: [...] } o directamente un array
   * 
   * @returns {Array} Lista normalizada de artistas
   */
  const topArtists = useMemo(() => {
    if (!topArtistsData) return [];
    if (Array.isArray(topArtistsData)) return topArtistsData;
    return topArtistsData.items || [];
  }, [topArtistsData]);

  /**
   * Normaliza datos de canciones recientes
   * Spotify devuelve { items: [{ track: {...}, played_at: ... }] }
   * 
   * @returns {Array} Lista normalizada de canciones recientes
   */
  const recentTracks = useMemo(() => {
    if (!recentTracksData) return [];
    if (Array.isArray(recentTracksData)) return recentTracksData;
    // En 'recently-played', items contiene { track: {...}, played_at: ... }
    return recentTracksData.items || [];
  }, [recentTracksData]);

  // ========== ESTADOS DE CARGA ==========

  if (loadingLib || loadingArtists || loadingRecent) {
    return (
      <MainLayout>
        <div className="flex h-screen items-center justify-center">
          <Loader size="large" />
        </div>
      </MainLayout>
    );
  }

  // ========== COMPONENTES INTERNOS ==========
  
  /**
   * Componente MiniCard interno para playlists
   * Diseño compacto con imagen, título y botón de play flotante
   * 
   * @param {Object} props - Propiedades del componente
   * @param {Object} props.item - Datos de la playlist
   * @param {string} props.type - Tipo de contenido ('playlist')
   * @returns {JSX.Element} Mini card renderizada
   */
  const MiniCard = ({ item, type }) => (
    <div 
      onClick={() => navigate(item.uiPath || `/playlist/${item.playlist_id || item.id}`)}
      className="group relative flex items-center bg-[#2a2a2a] hover:bg-[#3E3E3E] rounded-md overflow-hidden cursor-pointer transition-all duration-300 h-16 pr-4 shadow-md gap-4 select-none"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          navigate(item.uiPath || `/playlist/${item.playlist_id || item.id}`);
          e.preventDefault();
        }
      }}
      aria-label={`Ir a playlist: ${item.uiTitle || item.name}`}
    >
      {/* Imagen de la playlist */}
      <div className="h-full w-16 flex-shrink-0 shadow-lg">
        <img 
          src={item.uiImage || item.image || '/default-playlist.jpg'} 
          alt={item.uiTitle || item.name} 
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
      
      {/* Título de la playlist */}
      <span className="font-bold text-white text-sm line-clamp-2 flex-1 pr-8">
        {item.uiTitle || item.name}
      </span>
      
      {/* Botón de play flotante (visible en hover) */}
      <div 
        className="absolute right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-xl translate-y-1 group-hover:translate-y-0"
        aria-hidden="true"
      >
        <button 
          className="rounded-full bg-green-500 p-2.5 flex items-center justify-center hover:scale-105 transition-transform"
          onClick={(e) => {
            e.stopPropagation();
            playCard(item, type);
          }}
          aria-label={`Reproducir playlist: ${item.uiTitle || item.name}`}
        >
          <Play size={18} fill="black" className="text-black ml-0.5" />
        </button>
      </div>
    </div>
  );

  return (
    <MainLayout>
      <div className="flex flex-col gap-8 pt-4 px-6 md:px-8 pb-20">
        
        {/* === NAVEGACIÓN SUPERIOR (Filtros de sección) === */}
        <div 
          className="flex items-center gap-3 sticky top-0 z-20 py-2 -mx-2 px-2 backdrop-blur-sm bg-[#121212]/95"
          role="tablist"
          aria-label="Secciones principales de la aplicación"
        >
          {navFilters.map((filter) => (
            <button
              key={filter.label}
              onClick={() => navigate(filter.path)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all border ${
                filter.isActive
                  ? 'bg-white text-black border-white'
                  : 'bg-white/10 text-white border-transparent hover:bg-white/20'
              }`}
              role="tab"
              aria-selected={filter.isActive}
              aria-controls={`${filter.label.toLowerCase()}-panel`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        
        {/* === SECCIÓN 1: "BUENOS DÍAS" (Playlists personales) === */}
        {playlists && playlists.length > 0 && (
          <section id="buenos-dias-panel" role="region" aria-label="Playlists personales">
            <h2 className="text-2xl font-bold text-white mb-4">Buenos días</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {playlists.slice(0, 6).map((playlist) => (
                <MiniCard 
                  key={playlist.safeId} 
                  item={playlist} 
                  type="playlist" 
                />
              ))}
            </div>
          </section>
        )}

        {/* === SECCIÓN 2: "CREADO PARA TI" (Artistas recomendados) === */}
        {topArtists.length > 0 && (
          <section id="creado-para-ti-panel" role="region" aria-label="Artistas recomendados">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">Creado para ti</h2>
              <button 
                className="text-xs font-bold text-gray-400 hover:text-white cursor-pointer uppercase tracking-wider"
                onClick={() => navigate('/artists')}
                aria-label="Ver todos los artistas"
              >
                Mostrar todo
              </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {topArtists.slice(0, 5).map((artist) => (
                <ArtistCard 
                  key={artist.id} 
                  artist={artist} 
                  onClick={(id) => navigate(`/artist/${id}`)} 
                />
              ))}
            </div>
          </section>
        )}

        {/* === SECCIÓN 3: "VUELVE A TU MÚSICA" (Reproducciones recientes) === */}
        {recentTracks.length > 0 && (
          <section id="vuelve-a-tu-musica-panel" role="region" aria-label="Reproducciones recientes">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">Vuelve a tu música</h2>
            </div>

            {/* Contenedor con diseño de box condensado */}
            <div className="bg-[#181818]/60 border border-white/5 rounded-2xl p-2 backdrop-blur-sm">
              <div className="flex flex-col">
                {recentTracks.map((item, index) => {
                  // Normalización de datos para SongCard
                  const rawTrack = item.track || item;
                  
                  const normalizedTrack = {
                    ...rawTrack,
                    id: rawTrack.id || rawTrack.song_id,
                    uiTitle: rawTrack.name,
                    uiSubtitle: rawTrack.artists?.[0]?.name,
                    uiImage: rawTrack.album?.images?.[0]?.url,
                    // Datos necesarios para reproducción
                    uri: rawTrack.uri,
                    artist_id: rawTrack.artists?.[0]?.id,
                    album_id: rawTrack.album?.id
                  };

                  return (
                    <SongCard 
                      key={`${normalizedTrack.id}-${index}`}
                      item={normalizedTrack}
                      variant="row"
                      index={index}
                      showIndex={false}
                      showAlbum={true}
                    />
                  );
                })}
              </div>
            </div>
          </section>
        )}

      </div>
    </MainLayout>
  );
};

export default MusicPage;