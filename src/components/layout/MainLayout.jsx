import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';
import Player from '../music/Player'; 
import { useSpotify } from '../../hooks/useSpotify'; 


const MainLayout = ({ children, showSearch = true }) => {
  // Verificamos si hay reproducción para ajustar el espaciado
  const { currentPlayback } = useSpotify();
  const hasActivePlayer = !!currentPlayback?.item;

  return (
    <div className="flex flex-col h-screen bg-[#050511] text-white overflow-hidden">
      
      <Header showSearch={showSearch} />
      
      {/* ÁREA PRINCIPAL */}
      <div className="flex flex-1 overflow-hidden p-2 gap-2">
        
        {/* 1. CAJA DEL SIDEBAR */}
        <div className="hidden md:flex w-[350px] flex-shrink-0 h-full">
          <Sidebar />
        </div>

        {/* 2. CAJA DEL CONTENIDO PRINCIPAL */}
        <div className="flex-1 bg-[#0f0f1e] rounded-lg overflow-hidden flex flex-col relative shadow-2xl shadow-black/50">
          
          {/* 
             Contenido Scrollable 
             Agregamos 'pb-32' si hay player activo para que el contenido no quede tapado 
          */}
          <main className={`flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-900/40 scrollbar-track-transparent hover:scrollbar-thumb-purple-600/60 ${hasActivePlayer ? 'pb-28' : 'pb-6'}`}>
            <div className="p-6">
              {children}
            </div>
            
            {/* Footer de la página (Legal, enlaces, etc) */}
            <Footer />
          </main>
          
          {/* 
             3. REPRODUCTOR FIJO
             Se coloca aquí para que esté sobre el contenido pero dentro del layout visual
          */}
          <Player />
          
        </div>
      </div>
    </div>
  );
};

export default MainLayout;