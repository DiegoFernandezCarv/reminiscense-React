import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useQuery } from '@tanstack/react-query';
import { musicService } from '../api/music';
import Loader from '../components/common/Loader';
import SongCard from '../components/music/SongCard';
import AlbumCard from '../components/music/AlbumCard';
import { Play, CheckCircle, MoreHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePlayerStore } from '../store/playerStore';
import { formatDuration } from '../utils/formatters';

const Artist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = useState(false);
  const { startPlayback } = usePlayerStore(); // <--- 2. Obtener acción de reproducción

  const { data: artist, isLoading } = useQuery({
    queryKey: ['artist', id],
    queryFn: () => musicService.getArtistById(id),
    enabled: !!id,
    staleTime: 0,
    refetchOnMount: true,
  });

  const { data: topTracks } = useQuery({
    queryKey: ['artist-top-tracks', id],
    queryFn: () => musicService.getArtistTopTracks(id),
    enabled: !!id,
    staleTime: 0,
  });

  const { data: albums } = useQuery({
    queryKey: ['artist-albums', id],
    queryFn: () => musicService.getArtistAlbums(id),
    enabled: !!id,
    staleTime: 0,
  });

  useEffect(() => {
    setIsFollowing(false);
  }, [id]);

  // --- LÓGICA DE REPRODUCCIÓN CORREGIDA ---
  
  // Normalizar tracks para que el reproductor los entienda (URI, IDs, etc)
  const getProcessedTracks = () => {
    if (!topTracks) return [];
    return topTracks.map(track => ({
      ...track,
      id: track.id || track.song_id,
      uri: track.uri || track.spotify_uri || `spotify:track:${track.id}`,
      // Aseguramos info visual
      uiImage: track.album?.images?.[0]?.url || track.album_cover || track.image_url || '/default-album.jpg',
      uiTitle: track.name || track.title,
      uiSubtitle: artist?.name, // Para el player, sí necesitamos el artista
      artist_id: artist?.id || id,
      album_id: track.album?.id || track.album_id
    }));
  };

  const handlePlayTopTracks = () => {
    const tracks = getProcessedTracks();
    if (tracks.length > 0) {
      startPlayback(tracks, 0); // Reproducir lista completa desde la 1ra
      toast.success(`Reproduciendo populares de ${artist.name}`);
    }
  };

  const handlePlayTrack = (track) => {
    const tracks = getProcessedTracks();
    const index = tracks.findIndex(t => t.id === (track.id || track.song_id));
    
    if (index !== -1) {
      startPlayback(tracks, index); // Reproducir contexto desde esta canción
    } else {
      // Fallback
      startPlayback([track], 0);
    }
  };

  // --- PREPARACIÓN DE UI ---

  const rawFeaturedAlbum = albums?.[0];
  const featuredAlbum = rawFeaturedAlbum ? {
    ...rawFeaturedAlbum,
    artists: rawFeaturedAlbum.artists || [{ name: artist?.name || 'Artista' }],
    artist_name: artist?.name, 
    image_url: rawFeaturedAlbum.cover_image || rawFeaturedAlbum.cover_image_url || rawFeaturedAlbum.images?.[0]?.url
  } : null;

  const handleFollowArtist = () => {
    setIsFollowing(!isFollowing);
    toast.success(isFollowing ? 'Dejaste de seguir' : 'Siguiendo artista');
  };

  if (isLoading || !artist) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-screen bg-[#0a0e27]">
          <Loader size="large" />
        </div>
      </MainLayout>
    );
  }

  const artistImage = artist?.image_url || artist?.profile_image || '/default-artist.jpg';
  const listeners = artist?.followers 
    ? artist.followers.toLocaleString('es-ES') 
    : '0';

  return (
    <MainLayout className="p-0 overflow-hidden">
      <div className="flex flex-col min-h-screen bg-[#0a0e27]">
        
        {/* HEADER */}
        <div className="relative w-full h-[40vh] min-h-[340px] flex items-end pb-6 group">
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url(${artistImage})` }}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e27] via-[#0a0e27]/20 to-transparent"></div>
          </div>

          <div className="relative z-10 px-8 w-full flex flex-col gap-2">
            <div className="flex items-center gap-2 text-blue-400 mb-2">
              <CheckCircle className="fill-blue-500 text-white" size={24} />
              <span className="text-sm font-medium text-white tracking-wide">Artista verificado</span>
            </div>
            <h1 key={artist.name + id} className="text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tight drop-shadow-2xl">
              {artist?.name}
            </h1>
            <p className="text-white text-base font-medium mt-4 drop-shadow-md">
              {listeners} oyentes mensuales
            </p>
          </div>
        </div>

        {/* CONTENIDO */}
        <div className="flex-1 px-8 pb-24 bg-gradient-to-b from-[#0a0e27] to-[#020410]">
          
          <div className="flex items-center gap-6 py-8">
            <button 
              className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center hover:scale-105 hover:bg-green-400 transition-all shadow-lg"
              onClick={handlePlayTopTracks}
            >
              <Play size={28} fill="black" className="ml-1 text-black" />
            </button>
            <button onClick={handleFollowArtist} className={`px-6 py-1.5 rounded-full border text-sm font-bold tracking-wider uppercase transition-all ${isFollowing ? 'border-green-500 text-green-500' : 'border-gray-400 text-white hover:border-white'}`}>
              {isFollowing ? 'Siguiendo' : 'Seguir'}
            </button>
            <button className="text-gray-400 hover:text-white"><MoreHorizontal size={32} /></button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
            
            {/* LISTA POPULARES */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-white mb-6">Popular</h2>
              <div className="flex flex-col" key={`tracks-${id}`}>
                {topTracks && topTracks.length > 0 ? (
                  topTracks.slice(0, 5).map((track, index) => {
                    // Obtenemos la imagen
                    const image = track.album?.images?.[0]?.url || track.album_cover || track.image_url || '/default-album.jpg';
                    
                    return (
                      <SongCard
                        key={track.id || track.song_id || index}
                        item={{
                          ...track,
                          id: track.id || track.song_id,
                          uri: track.uri || track.spotify_uri || `spotify:track:${track.id}`,
                          uiImage: image,
                          uiTitle: track.name || track.title,
                          album: track.album, 
                          album_id: track.album?.id || track.album_id,
                          
                          duration_formatted: formatDuration(track.duration_ms || track.duration),
                        }}
                        variant="row"
                        showIndex={true}
                        index={index}
                        showAlbum={false} 
                        
                        onPlay={() => handlePlayTrack(track)} 
                        type="track"
                      />
                    );
                  })
                ) : (
                  <p className="text-gray-500">No hay canciones populares.</p>
                )}
              </div>
            </div>
            {/* LANZAMIENTO DESTACADO */}
            <div className="lg:col-span-1">
              {featuredAlbum && (
                <div className="flex flex-col h-full">
                  <h2 className="text-2xl font-bold text-white mb-6">Lanzamiento destacado</h2>
                  <AlbumCard 
                    album={featuredAlbum}
                    size="sm"
                    showActions={true}
                    hoverEffect={true}
                    className="w-full bg-[#0f1535] hover:bg-[#151b42] transition-colors"
                    onClick={(id) => navigate(`/album/${id}`)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* DISCOGRAFÍA */}
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-white mb-6">Discografía</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4" key={`albums-${id}`}>
              {albums?.map((album) => (
                <AlbumCard
                    key={album.id}
                    album={{
                        ...album,
                        artists: album.artists || [{name: artist?.name}],
                        image_url: album.cover_image || album.cover_image_url || album.images?.[0]?.url,
                        title: album.name,
                    }}
                    variant="minimal"
                    onClick={(id) => navigate(`/album/${id}`)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Artist;