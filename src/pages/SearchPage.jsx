import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useQuery } from '@tanstack/react-query';
import { musicService } from '../api/music';
import Loader from '../components/common/Loader';
import SongCard from '../components/music/SongCard';
import ArtistCard from '../components/music/ArtistCard';
import AlbumCard from '../components/music/AlbumCard';
import PlaylistCard from '../components/music/PlaylistCard';
import { X, Play } from 'lucide-react';

/**
 * Página de Resultados de Búsqueda.
 * Maneja búsqueda global de Tracks, Artists, Albums y Playlists.
 * Incluye un "Top Result" destacado y filtros por categoría.
 */
const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const [activeFilter, setActiveFilter] = useState('all');
  
  // Hook de Búsqueda
  const { data: searchResults, isLoading, error } = useQuery({
    queryKey: ['search', query],
    queryFn: () => musicService.search(query, 'track,artist,album,playlist'),
    enabled: !!query.trim(), // Solo busca si hay texto
  });

  /**
   * Determina el resultado más relevante (Top Result) para mostrar destacado.
   * Prioridad: Artista > Canción.
   */
  const getTopResult = () => {
    if (!searchResults) return null;
    
    if (searchResults.artists?.results?.length > 0) {
       return { ...searchResults.artists.results[0], type: 'artist' };
    }
    if (searchResults.tracks?.results?.length > 0) {
       return { ...searchResults.tracks.results[0], type: 'track' };
    }
    return null;
  };

  const topResult = getTopResult();

  // Configuración de Filtros (Chips)
  const filters = [
    { id: 'all', label: 'Todo' },
    { id: 'tracks', label: 'Canciones' },
    { id: 'artists', label: 'Artistas' },
    { id: 'albums', label: 'Álbumes' },
    { id: 'playlists', label: 'Playlists' }
  ];

  // Navegación unificada
  const handleNavigate = (type, id) => {
    const path = type === 'track' ? `/song/${id}` 
               : type === 'artist' ? `/artist/${id}` 
               : type === 'album' ? `/album/${id}` 
               : `/playlist/${id}`;
    navigate(path);
  };

  // --- RENDERIZADO DEL TOP RESULT ---
  const renderTopResult = () => {
    if (!topResult) return null;

    const isArtist = topResult.type === 'artist';
    const image = isArtist 
        ? (topResult.image_url || topResult.images?.[0]?.url) 
        : (topResult.album_cover || topResult.image_url);
    const title = topResult.name || topResult.title;
    const subtitle = isArtist ? 'Artista' : topResult.artist_name || 'Canción';
    const id = isArtist ? topResult.artist_id : topResult.song_id;

    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold text-white">Resultado más relevante</h2>
        <div 
          onClick={() => handleNavigate(topResult.type, id)}
          className="
            group relative 
            p-8 rounded-2xl 
            bg-gradient-to-br from-[#0f0f1e]/90 to-purple-900/10 
            hover:from-[#181828] hover:to-purple-800/20 
            border border-purple-500/10 
            hover:border-purple-500/50 
            hover:shadow-2xl hover:shadow-purple-500/20 
            transition-all duration-300 
            cursor-pointer 
            flex flex-col gap-6 
            h-full min-h-[260px] 
            overflow-hidden
          "
        >
          {/* Overlay Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

          <div className={`w-28 h-28 shadow-2xl ${isArtist ? 'rounded-full' : 'rounded-lg'} overflow-hidden bg-black/20`}>
             <img 
               src={image} 
               alt={title} 
               className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
             />
          </div>

          <div className="mt-auto relative z-10">
            <h3 className="text-4xl font-black text-white mb-2 line-clamp-2 group-hover:text-purple-300 transition-colors tracking-tight">
                {title}
            </h3>
            <div className="flex items-center gap-2 text-sm">
               <span className="text-gray-200 font-bold bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full uppercase tracking-widest text-[10px] border border-white/5">
                 {subtitle}
               </span>
            </div>
          </div>

          {/* Botón Play Flotante */}
          <div className="absolute bottom-6 right-6 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-20">
            <button className="w-14 h-14 bg-purple-500 rounded-full flex items-center justify-center hover:scale-110 hover:bg-purple-400 text-black shadow-xl shadow-purple-900/30 transition-transform">
              <Play fill="black" size={28} className="ml-1" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --- VISTA "TODO" (Layout estilo Spotify) ---
  const renderAllView = () => {
    const tracks = searchResults?.tracks?.results?.slice(0, 4) || [];
    const artists = searchResults?.artists?.results?.slice(0, 6) || []; 
    const albums = searchResults?.albums?.results?.slice(0, 6) || [];
    
    // Evitar mostrar el artista destacado dos veces
    const displayArtists = topResult?.type === 'artist' 
        ? artists.filter(a => a.artist_id !== topResult.artist_id) 
        : artists;

    return (
      <div className="space-y-10">
        
        {/* SECCIÓN SUPERIOR: Top Result + Lista Canciones */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2">
            {renderTopResult()}
          </div>

          <div className="lg:col-span-3 flex flex-col gap-4">
             <h2 className="text-2xl font-bold text-white">Canciones</h2>
            <div className="flex flex-col">
              {tracks.map((track) => (
                <SongCard
                  key={track.song_id || track.id}
                  item={track} 
                  variant="row" 
                />
              ))}
            </div>
          </div>
        </div>

        {/* SECCIÓN: Artistas */}
        {displayArtists.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Artistas</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {displayArtists.map(artist => (
                <ArtistCard
                  key={artist.artist_id}
                  artist={artist}
                  onClick={(id) => navigate(`/artist/${id}`)}
                />
              ))}
            </div>
          </div>
        )}

        {/* SECCIÓN: Álbumes */}
        {albums.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Álbumes</h2>
            <AlbumCard.Grid>
              {albums.map(album => {
                const albumId = album.album_id || album.id;
                return (
                  <AlbumCard
                    key={albumId}
                    album={album}
                    onClick={(id) => navigate(`/album/${id}`)}
                  />
                );
              })}
            </AlbumCard.Grid>
          </div>
        )}

        {/* SECCIÓN: Playlists */}
        {searchResults?.playlists?.results?.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Playlists</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {searchResults.playlists.results.slice(0, 5).map(playlist => (
                <PlaylistCard 
                  key={playlist.playlist_id} 
                  playlist={{
                    ...playlist,
                    cover_image_url: playlist.image_url || playlist.image,
                    owner: playlist.owner || 'Spotify',
                    id: playlist.playlist_id
                  }} 
                  onClick={(id) => navigate(`/playlist/${id}`)} 
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // --- VISTAS ESPECÍFICAS (FILTRADAS) ---
  const renderFilteredView = () => {
    switch(activeFilter) {
      case 'tracks':
        return (
          <div className="space-y-2">
            <h2 className="text-2xl font-bold mb-4">Todas las canciones para "{query}"</h2>
            {searchResults?.tracks?.results?.map((track, i) => (
              <SongCard
                key={track.song_id || track.id}
                index={i}
                showIndex={true}
                item={track} 
                variant="row"
              />
            ))}
          </div>
        );
      
      case 'artists':
        return (
          <div>
            <h2 className="text-2xl font-bold mb-4">Todos los artistas para "{query}"</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {searchResults?.artists?.results?.map(artist => (
                  <ArtistCard 
                    key={artist.artist_id} 
                    artist={artist} 
                    onClick={(id) => navigate(`/artist/${id}`)} 
                  />
              ))}
            </div>
          </div>
        );
        
      case 'albums':
        return (
          <div>
            <h2 className="text-2xl font-bold mb-4">Todos los álbumes para "{query}"</h2>
            <AlbumCard.Grid>
              {searchResults?.albums?.results?.map(album => {
                const albumId = album.album_id || album.id;
                return (
                  <AlbumCard 
                    key={albumId}
                    album={album}
                    onClick={(id) => navigate(`/album/${id}`)}
                  />
                );
              })}
            </AlbumCard.Grid>
          </div>
        );

      case 'playlists':
        return (
          <div>
            <h2 className="text-2xl font-bold mb-4">Todas las playlists para "{query}"</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {searchResults?.playlists?.results?.map(playlist => (
                <PlaylistCard 
                  key={playlist.playlist_id} 
                  playlist={{
                    ...playlist,
                    cover_image_url: playlist.image_url || playlist.image,
                    owner: playlist.owner || 'Spotify',
                    id: playlist.playlist_id
                  }} 
                  onClick={(id) => navigate(`/playlist/${id}`)} 
                />
              ))}
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  // --- ESTADOS DE CARGA Y ERROR ---
  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center h-full min-h-[50vh]">
          <Loader size="large" />
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center h-full text-red-400 gap-4">
          <X size={64} />
          <h2 className="text-2xl font-bold">Error al cargar resultados</h2>
        </div>
      </MainLayout>
    );
  }

  const hasResults = topResult || searchResults?.tracks?.results?.length > 0;

  return (
    <MainLayout>
      <div className="p-6 md:p-8 pt-6 min-h-screen pb-24">
        
        {/* BARRA DE FILTROS */}
        <div className="flex items-center gap-3 mb-8 sticky top-0 bg-[#0f0f1e] z-10 py-4 -mt-4">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                activeFilter === filter.id
                  ? 'bg-white text-black'
                  : 'bg-[#2a2a2a] text-white hover:bg-[#3a3a3a]'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* CONTENIDO PRINCIPAL */}
        {!hasResults ? (
           <div className="text-center py-20">
             <h3 className="text-2xl font-bold text-white mb-2">No se encontraron resultados para "{query}"</h3>
             <p className="text-gray-400">Asegúrate de que las palabras estén escritas correctamente.</p>
           </div>
        ) : (
           activeFilter === 'all' ? renderAllView() : renderFilteredView()
        )}
        
      </div>
    </MainLayout>
  );
};

export default SearchPage;