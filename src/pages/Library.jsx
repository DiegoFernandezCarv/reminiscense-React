import { useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import PlaylistCard from '../components/music/PlaylistCard';
import ArtistCard from '../components/music/ArtistCard';
import Loader from '../components/common/Loader';
import { ListMusic, Mic2, Plus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
// IMPORTAMOS EL HOOK UNIFICADO
import { useLibraryData } from '../hooks/useLibraryData';
import { useNavigate } from 'react-router-dom';

const Library = () => {
  const [activeTab, setActiveTab] = useState('playlists');
    const navigate = useNavigate();
  
  // USAMOS EL HOOK
  const { 
    playlists, 
    artists, 
    isLoading, 
    syncMutation 
  } = useLibraryData();

  const handlePlaylistClick = (id) => {
    navigate(`/playlist/${id}`);
  };
  
  const handleArtistClick = (id) => {
    navigate(`/artist/${id}`);
  };
  const handleCreatePlaylist = () => toast('Próximamente', { icon: '🚧' });

  return (
    <MainLayout>
      <div className="flex flex-col gap-6">

        
        
        {/* Encabezado */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
            <h1 className="text-3xl font-bold text-white">Tu Biblioteca</h1>
            
            <div className="flex gap-4">
                <button
                    onClick={() => syncMutation.mutate()}
                    disabled={syncMutation.isPending}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-full font-bold text-sm transition-all disabled:opacity-50"
                >
                    <RefreshCw size={18} className={syncMutation.isPending ? 'animate-spin' : ''} />
                    {syncMutation.isPending ? 'Sincronizando...' : 'Sincronizar'}
                </button>

                <div className="flex items-center bg-[#121212] p-1 rounded-full border border-white/10">
                    <button
                        onClick={() => setActiveTab('playlists')}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'playlists' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
                    >
                        <ListMusic size={18} /> <span className="hidden sm:inline">Playlists</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('artists')}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'artists' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
                    >
                        <Mic2 size={18} /> <span className="hidden sm:inline">Artistas</span>
                    </button>
                </div>
            </div>
        </div>

        {isLoading ? (
            <div className="h-64 flex items-center justify-center">
                <Loader size="large" />
            </div>
        ) : (
            <>
                {/* VISTA PLAYLISTS */}
                {activeTab === 'playlists' && (
                    <div className="animate-fade-in">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            <div onClick={handleCreatePlaylist} className="p-4 rounded-xl bg-gradient-to-br from-purple-900/40 to-blue-900/40 border border-white/10 hover:border-white/30 cursor-pointer group flex flex-col items-center justify-center h-full min-h-[240px]">
                                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <Plus size={32} className="text-white" />
                                </div>
                                <h3 className="font-bold text-white">Crear Playlist</h3>
                            </div>

                            {playlists.map((playlist) => (
                                <PlaylistCard 
                                    key={playlist.safeId} // USAMOS EL ID SEGURO
                                    playlist={playlist} 
                                    onClick={() => handlePlaylistClick(playlist.safeId)}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* VISTA ARTISTAS */}
                {activeTab === 'artists' && (
                    <div className="animate-fade-in">
                        {artists.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                                {artists.map((item) => (
                                    <ArtistCard 
                                        key={item.safeId} // USAMOS EL ID SEGURO
                                        artist={item.artist} // Pasamos el objeto interno que ya limpiamos
                                        onClick={() => handleArtistClick(item.safeId)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 bg-white/5 rounded-xl border border-dashed border-white/10">
                                <Mic2 size={48} className="mx-auto text-gray-500 mb-4" />
                                <h3 className="text-xl font-bold text-white">No sigues a ningún artista</h3>
                            </div>
                        )}
                    </div>
                )}
            </>
        )}
      </div>
    </MainLayout>
  );
};

export default Library;