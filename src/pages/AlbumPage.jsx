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
import { usePlayerStore } from '../store/playerStore'; 

/**
 * Página de Detalle de Álbum
 * 
 * Muestra información completa de un álbum musical incluyendo:
 * - Información del álbum (portada, título, artista, año, etc.)
 * - Lista completa de canciones con controles de reproducción individual
 * - Acciones globales del álbum (reproducir todo, favoritos, compartir)
 * - Álbumes relacionados del mismo artista
 * - Información de copyright y créditos
 * 
 * @component
 * @returns {JSX.Element} Página de detalle de álbum completa
 * 
 * @example
 * // Navegación a la página
 * navigate('/album/12345');
 * 
 * @routing
 * - Path: `/album/:id`
 * - Params: `id` - Identificador único del álbum
 * 
 * @features
 * - Reproducción completa del álbum o canciones individuales
 * - Navegación a artistas y otros álbumes relacionados
 * - Carga optimizada con React Query
 * - Diseño responsive con múltiples secciones
 * - Manejo de errores y estados de carga
 * - Acciones sociales (compartir, agregar a playlist)
 */
const AlbumPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { startPlayback } = usePlayerStore();
  
  // ========== CONSULTAS DE DATOS ==========
  
  /**
   * 1. Consulta: Obtener detalles principales del álbum
   * @property {Object} data - Datos completos del álbum
   * @property {boolean} isLoading - Estado de carga
   * @property {Function} refetch - Función para reintentar la consulta
   */
  const { data: album, isLoading, refetch } = useQuery({
    queryKey: ['album', id],
    queryFn: () => musicService.getAlbumById(id),
    enabled: !!id, // Solo ejecutar si hay ID
  });

  /**
   * 2. Consulta: Obtener lista de canciones del álbum
   * @property {Array} data - Array de canciones del álbum
   * @property {boolean} isLoading - Estado de carga
   */
  const { data: tracks, isLoading: loadingTracks } = useQuery({
    queryKey: ['album-tracks', id],
    queryFn: () => musicService.getAlbumTracks(id),
    enabled: !!id,
  });

  /**
   * 3. Consulta: Obtener álbumes relacionados del mismo artista
   * Solo se ejecuta si hay un artista principal identificado
   * @property {Array} data - Álbumes del mismo artista
   */
  const primaryArtistId = album?.artists?.[0]?.id;
  const { data: relatedAlbums } = useQuery({
    queryKey: ['artist-albums', primaryArtistId],
    queryFn: () => musicService.getArtistAlbums(primaryArtistId),
    enabled: !!primaryArtistId,
  });
  
  // Filtrar el álbum actual de la lista de relacionados
  const displayRelated = relatedAlbums
    ?.filter(a => String(a.id) !== String(id))
    ?.slice(0, 6) || [];

  // ========== MANEJADORES DE REPRODUCCIÓN ==========

  /**
   * Reproduce el álbum completo desde la primera canción
   * @async
   */
  const handlePlayAlbum = async () => {
    if (albumTracks.length > 0) {
        handlePlayTrack(0); // Reproducir desde la primera canción
    } else {
        toast.error("Álbum vacío");
    }
  };

  /**
   * Reproduce una canción específica del álbum
   * @param {number} startIndex - Índice de la canción a reproducir
   */
  const handlePlayTrack = (startIndex) => {
    if (!albumTracks || albumTracks.length === 0) return;

    // Normalizar todas las canciones del álbum para el reproductor
    const formattedQueue = albumTracks.map(t => ({
      ...t,
      id: t.id || t.song_id,
      // Construir URI de Spotify si no viene
      uri: t.uri || t.spotify_uri || `spotify:track:${t.id || t.song_id}`,
      title: t.name || t.title,
      // Usar imagen del álbum para todas las canciones
      image: albumImage, 
      artist: t.artists?.[0]?.name || album?.artists?.[0]?.name || 'Artista',
      album_id: id // Referencia al álbum padre
    }));

    // Enviar al store: Lista completa + índice donde se hizo clic
    startPlayback(formattedQueue, startIndex);
    toast.success(`Reproduciendo: ${formattedQueue[startIndex].title}`);
  };

  // ========== MANEJADORES DE ACCIONES ==========

  /**
   * Maneja la acción de agregar álbum a favoritos
   * @async
   */
  const handleFavoriteAlbum = async () => {
    toast('Función de favoritos próximamente', { icon: '❤️' });
  };

  /**
   * Maneja la acción de compartir el álbum
   * Usa Web Share API si está disponible, sino copia enlace al portapapeles
   * @async
   */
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

  /**
   * Maneja la acción de agregar a playlist
   */
  const handleAddToPlaylist = () => {
    toast('Selecciona una playlist', { icon: '➕' });
  };

  /**
   * Maneja el menú de opciones para una canción específica
   * @param {Object} track - Canción para mostrar opciones
   */
  const handleMoreOptions = (track) => {
    toast(`Opciones para ${track.title}`, { icon: '⚙️' });
  };

  // ========== ESTADOS DE CARGA ==========

  if (isLoading || loadingTracks) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader size="large" />
        </div>
      </MainLayout>
    );
  }

  // ========== PREPARACIÓN DE DATOS VISUALES ==========

  /**
   * URL de la imagen del álbum con múltiples fallbacks
   */
  const albumImage = album?.images?.[0]?.url || album?.image_url || album?.image || '/default-album.jpg';
  
  /**
   * Nombre del álbum
   */
  const albumName = album?.name || 'Álbum sin nombre';
  
  /**
   * Tipo de álbum: album, single, compilation
   */
  const albumType = album?.album_type || 'album';
  
  /**
   * Año de lanzamiento del álbum
   */
  const releaseYear = album?.release_date 
    ? new Date(album.release_date).getFullYear()
    : album?.release_year || 'N/A';
  
  /**
   * Lista de artistas del álbum
   */
  const albumArtists = album?.artists || [];
  const primaryArtist = albumArtists[0];
  const artistNames = albumArtists.map(artist => artist.name).join(', ');

  /**
   * Lista de canciones del álbum
   */
  const albumTracks = tracks || [];
  const totalSongs = albumTracks.length;
  
  /**
   * Duración total del álbum en milisegundos
   */
  const totalDuration = albumTracks.reduce((total, track) => total + (track.duration || 0), 0);

  return (
    <MainLayout>
      {/* --- HERO SECTION REFACTORIZADO --- */}
      <EntityHeader
        coverImage={albumImage}
        title={albumName}
        subtitle={albumType === 'single' ? 'Sencillo' : albumType === 'compilation' ? 'Compilación' : 'Álbum'}
        bgColor="from-indigo-900/40" // Color específico para álbumes
        metaData={
          <>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {/* Imagen del artista principal */}
                {primaryArtist?.images?.[0]?.url ? (
                  <img 
                    src={primaryArtist.images[0].url} 
                    alt={primaryArtist.name} 
                    className="w-6 h-6 rounded-full" 
                  />
                ) : (
                  <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-black font-bold text-xs">
                    {primaryArtist?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-1">
                {albumArtists.map((artist, index) => (
                  <React.Fragment key={artist.id || index}>
                    <Link 
                      to={`/artist/${artist.id}`} 
                      className="hover:underline font-bold hover:text-green-400 transition-colors"
                    >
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

      {/* Indicador de popularidad (si está disponible) */}
      {album?.popularity && (
        <div className="flex items-center gap-6 mb-4">
          <div className="flex items-center gap-5">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-400">
              Popularidad: {album.popularity}%
            </span>
          </div>
        </div>
      )}

      {/* --- CONTENIDO PRINCIPAL --- */}
      <div className="px-8 py-6 bg-gradient-to-b from-[#121212]/50 to-[#121212]">
        
        {/* Barra de Herramientas del Álbum */}
        <div className="flex items-center justify-between mb-8">
          {/* Controles principales (izquierda) */}
          <div className="flex items-center gap-4">
            <button 
              onClick={handlePlayAlbum}
              className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center hover:scale-105 hover:bg-green-400 transition-all shadow-lg group"
              aria-label="Reproducir álbum completo"
            >
              <Play size={28} fill="black" className="ml-1 text-black group-hover:scale-110 transition-transform" />
            </button>
            
            <button 
              onClick={handleFavoriteAlbum} 
              className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group"
              aria-label="Agregar álbum a favoritos"
            >
              <Heart size={22} className="text-gray-300 group-hover:text-white" />
            </button>
            
            <button 
              onClick={handleShareAlbum} 
              className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group"
              aria-label="Compartir álbum"
            >
              <MoreHorizontal size={22} className="text-gray-300 group-hover:text-white" />
            </button>
          </div>
          
          {/* Acciones secundarias (derecha) */}
          <div className="flex items-center gap-3">
            <button 
              onClick={handleShareAlbum} 
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-sm"
              aria-label="Compartir"
            >
              <Share2 size={16} /> <span className="hidden md:inline">Compartir</span>
            </button>
            
            <button 
              onClick={handleAddToPlaylist} 
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-sm"
              aria-label="Agregar a playlist"
            >
              <PlusCircle size={16} /> <span className="hidden md:inline">Agregar</span>
            </button>
            
            {album?.available_markets?.length > 0 && (
              <button 
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-sm"
                aria-label="Descargar álbum"
              >
                <Download size={16} /> <span className="hidden md:inline">Descargar</span>
              </button>
            )}
          </div>
        </div>

        {/* Lista de Canciones del Álbum */}
        {albumTracks.length > 0 ? (
          <>
            <div className="flex flex-col">
              {albumTracks.map((track, index) => {
                const releaseDate = track.release_date || album.release_date;
                const formattedDate = releaseDate 
                  ? new Date(releaseDate).toLocaleDateString('es-ES', { year: 'numeric' }) 
                  : releaseYear;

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
                    onPlay={() => handlePlayTrack(index)}
                    onMore={() => handleMoreOptions(track)}
                  />
                );
              })}
            </div>

            {/* Copyrights y Créditos del Álbum */}
            <div className="mt-10 pt-6 border-t border-white/10 text-sm text-gray-400">
              <div className="flex flex-wrap justify-between items-center">
                <div>
                  <p className="mb-2">
                    <span className="font-medium text-white">{releaseYear}</span> • {album?.label || 'Sello independiente'}
                  </p>
                  {album?.copyrights?.length > 0 && (
                    <p className="text-xs">{album.copyrights[0]?.text}</p>
                  )}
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
          /* Estado vacío: Álbum sin canciones */
          <div className="text-center py-20 text-gray-500">
            <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-indigo-900/30 to-purple-900/30 rounded-full flex items-center justify-center">
              <Play size={64} className="text-gray-600" />
            </div>
            <p className="text-xl font-bold mb-2 text-white">Este álbum no tiene canciones</p>
            <p className="mb-6">Parece que el álbum está vacío o no se pudieron cargar las canciones.</p>
            <button 
              onClick={() => refetch()} 
              className="px-8 py-3 bg-white/10 text-white font-bold rounded-full hover:bg-white/20 transition-colors"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* --- SECCIÓN: ÁLBUMES RELACIONADOS --- */}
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
                  
                  // Normalizar nombre del artista con múltiples fallbacks
                  const computedArtistName = 
                      albumData.artist_name ||
                      albumData.artists?.[0]?.name ||
                      albumData.album?.artists?.[0]?.name ||
                      primaryArtist?.name ||
                      'Artista desconocido';

                  // Normalizar datos para AlbumCard
                  const normalizedAlbum = {
                    ...albumData,
                    image_url: albumData.image_url || albumData.images?.[0]?.url || albumData.cover_image_url,
                    
                    // 🔧 FIX CRÍTICO: Forzar estructura de artistas que AlbumCard espera
                    // AlbumCard prioriza 'album.artists', esta normalización asegura compatibilidad
                    artists: [{ name: computedArtistName }],
                    
                    // Fallback adicional por compatibilidad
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