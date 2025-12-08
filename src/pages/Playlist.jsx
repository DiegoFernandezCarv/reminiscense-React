import React from 'react';
import { useParams } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useQuery } from '@tanstack/react-query';
import { musicService } from '../api/music';
import Loader from '../components/common/Loader';
import SongCard from '../components/music/SongCard';
import { useAlbumPlaylist } from '../hooks/useAlbumPlaylist';
import { useAuthStore } from '../store/authStore';
import EntityHeader from '../components/common/EntityHeader';
import { 
  Play, 
  MoreHorizontal, 
  Clock, 
  Heart,
  Share2,
  PlusCircle,
  Music
} from 'lucide-react';

const Playlist = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  
  const { data: playlist, isLoading, refetch } = useQuery({
    queryKey: ['playlist', id],
    queryFn: () => musicService.getPlaylistDetails(id),
    enabled: !!id,
  });

  // Hook personalizado - pasamos playlist.songs como tracks
  const {
    coverImage,
    title,
    contentType,
    processedTracks,
    stats,
    isPlaying,
    handlePlay,
    handlePlayTrack,
    handleFavorite,
    handleShare,
    handleAddToPlaylist,
    handleMoreOptions
  } = useAlbumPlaylist(playlist, playlist?.songs, 'playlist');

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader size="large" />
        </div>
      </MainLayout>
    );
  }

  const { totalSongs, totalDurationFormatted } = stats;
  const owner = playlist?.user || playlist?.owner || user?.username || 'Usuario';

return (
  <MainLayout>
    {/* === HEADER BANNER REFACTORIZADO === */}
    <EntityHeader 
      coverImage={coverImage}
      title={title}
      subtitle={contentType}
      description={playlist?.description}
      metaData={
        <>
          <div className="flex items-center gap-1 flex-shrink-0">
            <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-black font-bold text-xs">
              {owner.charAt(0).toUpperCase()}
            </div>
            <span className="text-white hover:underline cursor-pointer font-bold">
              {owner}
            </span>
          </div>
          <span className="text-gray-400">•</span>
          <span>{totalSongs} {totalSongs === 1 ? 'canción' : 'canciones'}</span>
          <span className="text-gray-400">•</span>
          <span className="text-gray-400 opacity-80">{totalDurationFormatted}</span>
        </>
      }
    />

      {/* === ACCIONES Y LISTA === */}
      <div className="px-8 pb-10 bg-gradient-to-b from-[#121212]/50 to-[#121212] min-h-[500px]">
        
        {/* Botones de acción */}
        <div className="flex items-center gap-4 py-6 mb-2">
          {/* Botón Play */}
          <button 
            onClick={handlePlay}
            disabled={isPlaying || processedTracks.length === 0}
            className="w-14 h-14 bg-purple-500 rounded-full flex items-center justify-center hover:scale-105 hover:bg-green-400 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Reproducir playlist"
          >
            <Play size={28} fill="black" className="ml-1 text-black" />
          </button>
          
          {/* Botón Favorito */}
          <button 
            onClick={handleFavorite}
            className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group"
            aria-label="Agregar a favoritos"
          >
            <Heart size={22} className="text-gray-300 group-hover:text-white" />
          </button>
          
          {/* Botón Compartir */}
          <button 
            onClick={handleShare}
            className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group"
            aria-label="Compartir"
          >
            <Share2 size={22} className="text-gray-300 group-hover:text-white" />
          </button>
          
          {/* Más opciones */}
          <button 
            className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group"
            aria-label="Más opciones"
          >
            <MoreHorizontal size={22} className="text-gray-300 group-hover:text-white" />
          </button>
        </div>

        {/* === LISTA DE CANCIONES === */}
        {processedTracks.length > 0 ? (
          <>
            {/* Encabezados */}
            <div className="grid grid-cols-12 gap-4 px-4 py-2 border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider mb-2">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-5 md:col-span-5">Título</div>
              <div className="col-span-3 hidden md:block">Álbum</div>
              <div className="col-span-2 hidden lg:block">Fecha agregada</div>
              <div className="col-span-1 text-right flex justify-end pr-8">
                <Clock size={16}/>
              </div>
            </div>

            {/* Canciones */}
            <div className="flex flex-col">
              {processedTracks.map((track, index) => (
                <SongCard
                  key={track.song_id || index}
                  item={{
                    ...track,
                    uiImage: track.album_cover || track.image_url || '/default-track.jpg',
                    uiTitle: track.title,
                    uiSubtitle: track.artist_name,
                    album_name: track.album_title || 'Sencillo',
                    added_at: track.dateAdded
                  }}
                  variant="row"
                  index={index}
                  showIndex={true}
                  onPlay={() => handlePlayTrack(track)}
                  onMore={() => handleMoreOptions(track)}
                  type="track"
                />
              ))}
            </div>
          </>
        ) : (
          /* Estado vacío */
          <div className="text-center py-20 text-gray-500">
            <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-purple-900/30 to-pink-900/30 rounded-full flex items-center justify-center">
              <Music size={64} className="text-gray-600" />
            </div>
            <p className="text-xl font-bold mb-2 text-white">
              Tu playlist está vacía
            </p>
            <p className="mb-6">
              Busca canciones y agrégalas para empezar a escuchar.
            </p>
            <button 
              onClick={() => refetch()}
              className="px-8 py-3 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform"
            >
              Buscar canciones
            </button>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Playlist;