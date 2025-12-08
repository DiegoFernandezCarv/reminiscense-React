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

/**
 * Página de Detalle de Artista
 * 
 * Muestra información completa de un artista musical incluyendo:
 * - Perfil del artista con imagen de fondo y verificación
 * - Canciones más populares del artista con reproducción contextual
 * - Discografía completa (álbumes y sencillos)
 * - Lanzamiento destacado (último álbum)
 * - Estadísticas (oyentes mensuales)
 * - Funcionalidad de seguir/dejar de seguir artista
 * 
 * @component
 * @returns {JSX.Element} Página de detalle de artista completa
 * 
 * @example
 * // Navegación a la página
 * navigate('/artist/12345');
 * 
 * @routing
 * - Path: `/artist/:id`
 * - Params: `id` - Identificador único del artista
 * 
 * @features
 * - Reproducción de canciones populares en contexto (manteniendo cola)
 * - Navegación a álbumes individuales
 * - Sistema de "seguir" artista con estado local
 * - Diseño visual con gradientes y efectos hover
 * - Carga optimizada con React Query
 * - Responsive design para todos los dispositivos
 */
const Artist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = useState(false);
  const { startPlayback } = usePlayerStore(); // Acción para reproducir desde el store global

  // ========== CONSULTAS DE DATOS ==========

  /**
   * Consulta: Obtener información principal del artista
   * @property {Object} data - Datos completos del artista
   * @property {boolean} isLoading - Estado de carga
   */
  const { data: artist, isLoading } = useQuery({
    queryKey: ['artist', id],
    queryFn: () => musicService.getArtistById(id),
    enabled: !!id, // Solo ejecutar si hay ID
    staleTime: 0, // Los datos se consideran "stale" inmediatamente
    refetchOnMount: true, // Refrescar al montar el componente
  });

  /**
   * Consulta: Obtener canciones más populares del artista
   * @property {Array} data - Canciones ordenadas por popularidad
   * @property {boolean} isLoading - Estado de carga
   */
  const { data: topTracks } = useQuery({
    queryKey: ['artist-top-tracks', id],
    queryFn: () => musicService.getArtistTopTracks(id),
    enabled: !!id,
    staleTime: 0,
  });

  /**
   * Consulta: Obtener discografía del artista (álbumes)
   * @property {Array} data - Lista de álbumes del artista
   * @property {boolean} isLoading - Estado de carga
   */
  const { data: albums } = useQuery({
    queryKey: ['artist-albums', id],
    queryFn: () => musicService.getArtistAlbums(id),
    enabled: !!id,
    staleTime: 0,
  });

  // ========== EFECTOS ==========

  /**
   * Efecto: Resetear estado de "seguir" cuando cambia el artista
   * @dependencies [id]
   */
  useEffect(() => {
    setIsFollowing(false);
  }, [id]);

  // ========== LÓGICA DE REPRODUCCIÓN ==========

  /**
   * Normaliza las canciones para el reproductor global
   * Asegura que todas las canciones tengan la estructura esperada
   * @returns {Array} Lista de canciones procesadas
   */
  const getProcessedTracks = () => {
    if (!topTracks) return [];
    return topTracks.map(track => ({
      ...track,
      id: track.id || track.song_id,
      // Construir URI de Spotify si no existe
      uri: track.uri || track.spotify_uri || `spotify:track:${track.id}`,
      // Información visual para UI
      uiImage: track.album?.images?.[0]?.url || track.album_cover || track.image_url || '/default-album.jpg',
      uiTitle: track.name || track.title,
      uiSubtitle: artist?.name, // Usar nombre del artista principal
      artist_id: artist?.id || id,
      album_id: track.album?.id || track.album_id
    }));
  };

  /**
   * Reproduce todas las canciones populares del artista
   * Crea una cola de reproducción con todas las canciones populares
   */
  const handlePlayTopTracks = () => {
    const tracks = getProcessedTracks();
    if (tracks.length > 0) {
      startPlayback(tracks, 0); // Reproducir lista completa desde la primera canción
      toast.success(`Reproduciendo populares de ${artist.name}`);
    }
  };

  /**
   * Reproduce una canción específica dentro del contexto del artista
   * Mantiene la cola de canciones populares pero empieza desde la canción seleccionada
   * @param {Object} track - Canción a reproducir
   */
  const handlePlayTrack = (track) => {
    const tracks = getProcessedTracks();
    const index = tracks.findIndex(t => t.id === (track.id || track.song_id));
    
    if (index !== -1) {
      // Reproducir en contexto: todas las canciones populares desde esta posición
      startPlayback(tracks, index);
    } else {
      // Fallback: reproducir solo esta canción
      startPlayback([track], 0);
    }
  };

  // ========== PREPARACIÓN DE UI ==========

  /**
   * Obtiene el álbum destacado (primer álbum de la discografía)
   * Normaliza datos para compatibilidad con AlbumCard
   */
  const rawFeaturedAlbum = albums?.[0];
  const featuredAlbum = rawFeaturedAlbum ? {
    ...rawFeaturedAlbum,
    artists: rawFeaturedAlbum.artists || [{ name: artist?.name || 'Artista' }],
    artist_name: artist?.name, 
    image_url: rawFeaturedAlbum.cover_image || rawFeaturedAlbum.cover_image_url || rawFeaturedAlbum.images?.[0]?.url
  } : null;

  /**
   * Maneja la acción de seguir/dejar de seguir al artista
   * Estado local (no persistente en backend)
   */
  const handleFollowArtist = () => {
    setIsFollowing(!isFollowing);
    toast.success(isFollowing ? 'Dejaste de seguir' : 'Siguiendo artista');
  };

  // ========== ESTADOS DE CARGA ==========

  if (isLoading || !artist) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-screen bg-[#0a0e27]">
          <Loader size="large" />
        </div>
      </MainLayout>
    );
  }

  // ========== DATOS VISUALES ==========

  /**
   * URL de la imagen del artista con fallback
   */
  const artistImage = artist?.image_url || artist?.profile_image || '/default-artist.jpg';
  
  /**
   * Número de oyentes mensuales formateado
   */
  const listeners = artist?.followers 
    ? artist.followers.toLocaleString('es-ES') 
    : '0';

  return (
    <MainLayout className="p-0 overflow-hidden">
      <div className="flex flex-col min-h-screen bg-[#0a0e27]">
        
        {/* --- HEADER DEL ARTISTA --- */}
        <div className="relative w-full h-[40vh] min-h-[340px] flex items-end pb-6 group">
          {/* Imagen de fondo con efectos */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url(${artistImage})` }}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e27] via-[#0a0e27]/20 to-transparent"></div>
          </div>

          {/* Contenido del header */}
          <div className="relative z-10 px-8 w-full flex flex-col gap-2">
            {/* Badge de artista verificado */}
            <div className="flex items-center gap-2 text-blue-400 mb-2">
              <CheckCircle className="fill-blue-500 text-white" size={24} />
              <span className="text-sm font-medium text-white tracking-wide">Artista verificado</span>
            </div>
            
            {/* Nombre del artista */}
            <h1 key={artist.name + id} className="text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tight drop-shadow-2xl">
              {artist?.name}
            </h1>
            
            {/* Estadísticas */}
            <p className="text-white text-base font-medium mt-4 drop-shadow-md">
              {listeners} oyentes mensuales
            </p>
          </div>
        </div>

        {/* --- CONTENIDO PRINCIPAL --- */}
        <div className="flex-1 px-8 pb-24 bg-gradient-to-b from-[#0a0e27] to-[#020410]">
          
          {/* Barra de controles */}
          <div className="flex items-center gap-6 py-8">
            {/* Botón de reproducción */}
            <button 
              className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center hover:scale-105 hover:bg-green-400 transition-all shadow-lg"
              onClick={handlePlayTopTracks}
              aria-label={`Reproducir canciones populares de ${artist.name}`}
            >
              <Play size={28} fill="black" className="ml-1 text-black" />
            </button>
            
            {/* Botón de seguir */}
            <button 
              onClick={handleFollowArtist} 
              className={`px-6 py-1.5 rounded-full border text-sm font-bold tracking-wider uppercase transition-all ${isFollowing ? 'border-green-500 text-green-500' : 'border-gray-400 text-white hover:border-white'}`}
              aria-label={isFollowing ? `Dejar de seguir a ${artist.name}` : `Seguir a ${artist.name}`}
            >
              {isFollowing ? 'Siguiendo' : 'Seguir'}
            </button>
            
            {/* Botón de más opciones */}
            <button 
              className="text-gray-400 hover:text-white"
              aria-label="Más opciones"
            >
              <MoreHorizontal size={32} />
            </button>
          </div>

          {/* Grid principal: Canciones populares + Lanzamiento destacado */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
            
            {/* COLUMNA IZQUIERDA: Canciones populares (2/3 en desktop) */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-white mb-6">Popular</h2>
              <div className="flex flex-col" key={`tracks-${id}`}>
                {topTracks && topTracks.length > 0 ? (
                  topTracks.slice(0, 5).map((track, index) => {
                    // Obtener imagen de la canción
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
            
            {/* COLUMNA DERECHA: Lanzamiento destacado (1/3 en desktop) */}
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

          {/* --- DISCOGRAFÍA COMPLETA --- */}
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