import React, { useMemo } from 'react';
import MainLayout from '../components/layout/MainLayout';
import { useQuery } from '@tanstack/react-query';
import { musicService } from '../api/music';
import { usePlayerStore } from '../store/playerStore';
import SongCard from '../components/music/SongCard';
import Loader from '../components/common/Loader';
import { Clock, History, Calendar } from 'lucide-react';
import { formatDate } from '../utils/formatters';

/**
 * Componente para mostrar el historial de reproducción
 * Utiliza el endpoint 'recent' que conectamos directamente a Spotify
 */
const Recent = () => {
  // 1. Obtener datos (Pedimos 50 para tener una buena lista)
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['recent-tracks-full'],
    queryFn: () => musicService.getRecentlyPlayed(50),
  });

  const { startPlayback } = usePlayerStore();

  // 2. Normalización de datos
  // El endpoint de Spotify devuelve: { items: [ { track: {...}, played_at: "..." } ] }
  const recentTracks = useMemo(() => {
    const rawItems = data?.items || [];
    
    return rawItems.map((item) => {
      const track = item.track || {};
      
      return {
        ...track,
        // IDs
        id: track.id,
        song_id: track.id,
        
        // Datos UI
        uiTitle: track.name,
        uiSubtitle: track.artists?.map(a => a.name).join(', '),
        uiImage: track.album?.images?.[0]?.url,
        
        // Datos para navegación y player
        uri: track.uri,
        artist_id: track.artists?.[0]?.id,
        album_id: track.album?.id,
        
        // Usamos 'played_at' como fecha para mostrar
        dateAdded: formatDate(item.played_at, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        
        // Guardamos el timestamp original para ordenamiento si fuera necesario
        played_at: item.played_at
      };
    }).filter(t => t.id); // Filtramos tracks nulos o locales sin ID
  }, [data]);

  // 3. Manejador de reproducción (Reproduce el historial como una cola)
  const handlePlay = (index) => {
    startPlayback(recentTracks, index);
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader size="large" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* HEADER SIMPLE CON GRADIENTE */}
      <div className="relative pt-10 px-8 pb-6 mb-4">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/30  -z-10"></div>
        
        <div className="flex items-end gap-6">
          <div className="w-40 h-40 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-lg shadow-2xl flex items-center justify-center">
            <History size={64} className="text-white drop-shadow-md" />
          </div>
          
          <div className="flex-1 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
              Historial
            </span>
            <h1 className="text-5xl font-black text-white mt-2 mb-4 tracking-tight">
              Recientes
            </h1>
            <p className="text-gray-400 text-sm font-medium">
              Las últimas canciones que has escuchado en Spotify.
            </p>
          </div>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="px-8 pb-10">
        
        {recentTracks.length > 0 ? (
          <div className="flex flex-col">
            {/* Encabezados de Tabla */}
            <div className="grid grid-cols-12 gap-4 px-4 py-2 border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider mb-2 sticky top-0  z-10">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-5 md:col-span-5">Título</div>
              <div className="col-span-3 hidden md:block">Álbum</div>
              <div className="col-span-2 hidden lg:block text-right pr-4"></div>
              <div className="col-span-1 text-right flex justify-end pr-8">
                <Clock size={16}/>
              </div>
            </div>

            {/* Lista de Canciones */}
            {recentTracks.map((track, index) => (
              <div key={`${track.id}-${track.played_at}-${index}`} className="group relative"> 
                {/* 
                   Nota: Usamos una key compuesta porque una misma canción 
                   puede aparecer varias veces en el historial 
                */}
                <SongCard
                  item={track}
                  variant="row"
                  index={index}
                  showIndex={true}
                  showAlbum={true}
                  onPlay={() => handlePlay(index)}
                />
                
                {/* 
                   Hack visual: SongCard usa la columna 'dateAdded' (col-span-2) para mostrar la fecha.
                   Como ya pasamos 'dateAdded' formateado en la normalización, se verá automáticamente.
                */}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white/5 rounded-xl border border-dashed border-white/10 mt-4">
            <Calendar size={48} className="mx-auto text-gray-600 mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Tu historial está vacío</h2>
            <p className="text-gray-400 mb-6">Escucha música para ver tu actividad aquí.</p>
            <button 
              onClick={() => refetch()}
              className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors text-sm font-bold"
            >
              Actualizar
            </button>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Recent;