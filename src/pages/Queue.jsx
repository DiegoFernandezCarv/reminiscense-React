import React from 'react';
import MainLayout from '../components/layout/MainLayout';
import SongCard from '../components/music/SongCard';
import { usePlayerStore } from '../store/playerStore';
import { ListMusic, Play } from 'lucide-react';

const Queue = () => {
  const { queue, currentTrack, currentIndex, startPlayback } = usePlayerStore();

  // Calcular canciones siguientes (desde la posición actual + 1 en adelante)
  const nextUp = queue.slice(currentIndex + 1);

  // Manejador para saltar a una canción específica de la cola sin recargarla
  const handleJumpToTrack = (track) => {
    // Buscamos el índice real en la cola completa
    const indexInQueue = queue.findIndex(t => t.id === track.id);
    
    if (indexInQueue !== -1) {
      // Usamos startPlayback con la MISMA cola, pero nuevo índice
      startPlayback(queue, indexInQueue);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto pt-6">
        
        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <ListMusic size={32} className="text-purple-500" />
            Cola de reproducción
          </h1>
        </div>

        {/* SECCIÓN: SONANDO AHORA */}
        {currentTrack ? (
          <div className="mb-10">
            <h2 className="text-xl font-bold text-white mb-4 text-opacity-90">
              Sonando ahora
            </h2>
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors">
               {/* Reutilizamos SongCard en modo 'row' pero destacada */}
               <SongCard 
                 item={currentTrack} 
                 variant="row" 
                 showIndex={false}
                 // No pasamos onPlay para que use la lógica por defecto (pause/resume)
               />
            </div>
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500">
            <p>No hay nada sonando actualmente.</p>
          </div>
        )}

        {/* SECCIÓN: A CONTINUACIÓN */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 text-opacity-90">
            A continuación
          </h2>
          
          {nextUp.length > 0 ? (
            <div className="flex flex-col">
              <div className="grid grid-cols-12 gap-4 px-4 py-2 border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider mb-2">
                <div className="col-span-1 text-center">#</div>
                <div className="col-span-5 md:col-span-5">Título</div>
                <div className="col-span-3 hidden md:block">Álbum</div>
                <div className="col-span-2 hidden lg:block">Agregado</div>
                <div className="col-span-1"></div>
              </div>

              {nextUp.map((track, index) => (
                <SongCard
                  key={`${track.id}-${index}`} // Key compuesta por si hay duplicados
                  item={track}
                  variant="row"
                  index={index + 1} // Índice visual relativo a la cola restante
                  showIndex={true}
                  onPlay={() => handleJumpToTrack(track)} // Saltar a esta canción
                />
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm mt-4 px-4">
              La cola está vacía. Añade canciones o reproduce un álbum.
            </p>
          )}
        </div>

      </div>
    </MainLayout>
  );
};

export default Queue;