import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useQuery } from '@tanstack/react-query';
import { musicService } from '../api/music';
import Loader from '../components/common/Loader';
import SongCard from '../components/music/SongCard';
import AlbumCard from '../components/music/AlbumCard';
import { Play, MoreHorizontal, Heart, Share2, PlusCircle, Download, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { spotifyService } from '../api/spotify';
import { formatTotalDuration, formatDuration } from '../utils/formatters';
import EntityHeader from '../components/common/EntityHeader';

/**
 * Página de Detalle de Álbum.
 * Muestra información del álbum, lista de canciones y álbumes relacionados del mismo artista.
 */
const AlbumPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // 1. Obtener detalles del álbum
  const { data: album, isLoading, refetch } = useQuery({
    queryKey: ['album', id],
    queryFn: () => musicService.getAlbumById(id),
    enabled: !!id,
  });

  // 2. Obtener canciones del álbum
  const { data: tracks, isLoading: loadingTracks } = useQuery({
    queryKey: ['album-tracks', id],
    queryFn: () => musicService.getAlbumTracks(id),
    enabled: !!id,
  });

  const primaryArtistId = album?.artists?.[0]?.id;
  
  // 3. Obtener álbumes relacionados (Discografía del artista)
  const { data: relatedAlbums } = useQuery({
    queryKey: ['artist-albums', primaryArtistId],
    queryFn: () => musicService.getArtistAlbums(primaryArtistId),
    enabled: !!primaryArtistId,
  });
  
  // Filtrar el álbum actual de la lista de relacionados
  const displayRelated = relatedAlbums
    ?.filter(a => String(a.id) !== String(id))
    ?.slice(0, 6) || [];

  // --- ACCIONES DE REPRODUCCIÓN ---

  const handlePlayAlbum = async () => {
    try {
      // Prioridad: URI de contexto (Spotify) > Lista de URIs manual
      if (album?.uri) {
        await spotifyService.play({ context_uri: album.uri });
        toast.success(`Reproduciendo ${album.name}`);
      } else if (tracks?.length > 0) {
        const uris = tracks.map(track => track.uri || track.song_id).filter(Boolean);
        if (uris.length > 0) {
          await spotifyService.play({ uris });
          toast.success(`Reproduciendo ${album.name}`);
        }
      }
    } catch (error) {
      console.error('Error al reproducir álbum:', error);
      toast.error('Error al reproducir el álbum');
    }
  };

  const handlePlayTrack = async (track) => {
    try {
      if (track.uri) {
        await spotifyService.play({ uris: [track.uri] });
        toast.success(`Reproduciendo ${track.title}`);
      }
    } catch (error) {
      console.error('Error al reproducir canción:', error);
      toast.error('Error al reproducir la canción');
    }
  };

  const handleFavoriteAlbum = async () => {
    toast('Función de favoritos próximamente', { icon: '❤️' });
  };

  const handleShareAlbum = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: album.name,
          text: `Escucha "${album.name}" en nuestra app`,
          url: window.location.href,
        });
      } catch (error) {
        console.error('Error al compartir:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast('Enlace copiado al portapapeles', { icon: '📋' });
    }
  };

  const handleAddToPlaylist = () => {
    toast('Selecciona una playlist', { icon: '➕' });
  };

  const handleMoreOptions = (track) => {
    toast(`Opciones para ${track.title}`, { icon: '⚙️' });
  };

  if (isLoading || loadingTracks) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader size="large" />
        </div>
      </MainLayout>
    );
  }

  // Preparación de datos visuales
  const albumImage = album?.images?.[0]?.url || album?.image_url || album?.image || '/default-album.jpg';
  const albumName = album?.name || 'Álbum sin nombre';
  const albumType = album?.album_type || 'album';
  const releaseYear = album?.release_date 
    ? new Date(album.release_date).getFullYear()
    : album?.release_year || 'N/A';
  
  const albumArtists = album?.artists || [];
  const primaryArtist = albumArtists[0];
  const artistNames = albumArtists.map(artist => artist.name).join(', ');

  const albumTracks = tracks || [];
  const totalSongs = albumTracks.length;
  const totalDuration = albumTracks.reduce((total, track) => total + (track.duration || 0), 0);
  
  return (
    <MainLayout>
{/* --- HERO SECTION REFACTORIZADO --- */}
<EntityHeader
  coverImage={albumImage}
  title={albumName}
  subtitle={albumType === 'single' ? 'Sencillo' : albumType === 'compilation' ? 'Compilación' : 'Álbum'}
  bgColor="from-indigo-900/40" // Color específico para álbumes si quieres variar
  metaData={
    <>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
           {/* Lógica de imagen de artista pequeño */}
           {primaryArtist?.images?.[0]?.url ? (
              <img src={primaryArtist.images[0].url} alt="" className="w-6 h-6 rounded-full" />
           ) : (
              <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-black font-bold text-xs">
                {primaryArtist?.name?.charAt(0).toUpperCase()}
              </div>
           )}
        </div>
        
        <div className="flex items-center gap-1">
          {albumArtists.map((artist, index) => (
            <React.Fragment key={artist.id || index}>
              <Link to={`/artist/${artist.id}`} className="hover:underline font-bold hover:text-green-400 transition-colors">
                {artist.name}
              </Link>
              {index < albumArtists.length - 1 && <span>, </span>}
            </React.Fragment>
          ))}
        </div>
      </div>
      
      <span className="text-gray-500">•</span>
      <span className="font-medium">{releaseYear}</span>
      <span className="text-gray-500">•</span>
      <span className="font-medium">{totalSongs} canciones</span>
      <span className="text-gray-500">•</span>
      <span className="font-medium">{formatTotalDuration(totalDuration)}</span>
    </>
  }
/>


{album?.popularity && (
  <div className="flex items-center gap-6 mb-4">
    <div className="flex items-center gap-5">
      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
      <span className="text-sm text-gray-400">Popularidad: {album.popularity}%</span>
    </div>
  </div>
)}

      {/* --- CONTENIDO PRINCIPAL --- */}
      <div className="px-8 py-6 bg-gradient-to-b from-[#121212]/50 to-[#121212]">
        
        {/* Barra de Herramientas */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={handlePlayAlbum}
              className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center hover:scale-105 hover:bg-green-400 transition-all shadow-lg group"
            >
              <Play size={28} fill="black" className="ml-1 text-black group-hover:scale-110 transition-transform" />
            </button>
            
            <button onClick={handleFavoriteAlbum} className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group">
              <Heart size={22} className="text-gray-300 group-hover:text-white" />
            </button>
            
            <button onClick={handleShareAlbum} className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group">
              <MoreHorizontal size={22} className="text-gray-300 group-hover:text-white" />
            </button>
          </div>
          
          <div className="flex items-center gap-3">
            <button onClick={handleShareAlbum} className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-sm">
              <Share2 size={16} /> <span className="hidden md:inline">Compartir</span>
            </button>
            
            <button onClick={handleAddToPlaylist} className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-sm">
              <PlusCircle size={16} /> <span className="hidden md:inline">Agregar</span>
            </button>
            
            {album?.available_markets?.length > 0 && (
              <button className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-sm">
                <Download size={16} /> <span className="hidden md:inline">Descargar</span>
              </button>
            )}
          </div>
        </div>

        {/* Lista de Canciones */}
        {albumTracks.length > 0 ? (
          <>
            <div className="flex flex-col">
              {albumTracks.map((track, index) => {
                const releaseDate = track.release_date || album.release_date;
                const formattedDate = releaseDate ? new Date(releaseDate).toLocaleDateString('es-ES', { year: 'numeric' }) : releaseYear;

                return (
                  <SongCard
                    key={track.id || index}
                    item={{
                      ...track,
                      duration: formatDuration(track.duration), 
                      album_id: id, 
                      album: album, 
                      uiImage: albumImage,
                    }}
                    variant="row"
                    index={index}
                    showIndex={true}
                    showAlbum={false}
                    onPlay={() => handlePlayTrack(track)}
                    onMore={() => handleMoreOptions(track)}
                  />
                );
              })}
            </div>

            {/* Copyrights y Créditos */}
            <div className="mt-10 pt-6 border-t border-white/10 text-sm text-gray-400">
              <div className="flex flex-wrap justify-between items-center">
                <div>
                  <p className="mb-2"><span className="font-medium text-white">{releaseYear}</span> • {album?.label || 'Sello independiente'}</p>
                  {album?.copyrights?.length > 0 && <p className="text-xs">{album.copyrights[0]?.text}</p>}
                </div>
                {album?.artists?.length > 1 && (
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-gray-500" />
                    <span className="font-medium text-white">{album.artists.length}</span>
                    <span>colaborador{album.artists.length > 1 ? 'es' : ''}</span>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-20 text-gray-500">
            <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-indigo-900/30 to-purple-900/30 rounded-full flex items-center justify-center">
              <Play size={64} className="text-gray-600" />
            </div>
            <p className="text-xl font-bold mb-2 text-white">Este álbum no tiene canciones</p>
            <p className="mb-6">Parece que el álbum está vacío o no se pudieron cargar las canciones.</p>
            <button onClick={() => refetch()} className="px-8 py-3 bg-white/10 text-white font-bold rounded-full hover:bg-white/20 transition-colors">Reintentar</button>
          </div>
        )}

        {/* --- SECCIÓN CORREGIDA: ÁLBUMES RELACIONADOS --- */}
        {displayRelated.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                Más de {primaryArtist?.name}
              </h2>
              <Link 
                to={`/artist/${primaryArtistId}`}
                className="text-sm font-bold text-gray-400 hover:text-white uppercase tracking-wider transition-colors"
              >
                Ver todo
              </Link>
            </div>
            
            <div className="mt-10">
              <h2 className="text-2xl font-bold text-white mb-4">Álbumes relacionados</h2>

              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {displayRelated.map((related) => {
                  const albumData = related.album || related;
                  const relatedId = albumData.album_id || albumData.id;
                  const computedArtistName = 
                      albumData.artist_name ||
                      albumData.artists?.[0]?.name ||
                      albumData.album?.artists?.[0]?.name ||
                      primaryArtist?.name || // Fallback al artista de la página
                      'Artista desconocido';

                  const normalizedAlbum = {
                    ...albumData,
                    image_url: albumData.image_url || albumData.images?.[0]?.url || albumData.cover_image_url,
                    
                    // 💡 FIX CRÍTICO: Sobrescribimos 'artists' como un array.
                    // AlbumCard da prioridad a 'album.artists'. Si '...albumData' trae
                    // una propiedad 'artists' vacía o malformada, AlbumCard fallaba.
                    // Al forzar esta estructura, aseguramos que AlbumCard encuentre el nombre.
                    artists: [{ name: computedArtistName }],
                    
                    // Fallback adicional por si acaso
                    artist_name: computedArtistName,
                  };

                  return (
                    <AlbumCard
                      key={relatedId}
                      album={normalizedAlbum}
                      size="md"
                      showActions={true}
                      onClick={(clickedId) => {
                        if (clickedId && clickedId !== 'undefined') {
                          navigate(`/album/${clickedId}`);
                          window.scrollTo(0, 0);
                        }
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default AlbumPage;