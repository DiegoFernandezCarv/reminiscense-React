import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';
import Player from '../music/Player'; 
import { useSpotify } from '../../hooks/useSpotify'; 

/**
 * Componente MainLayout - Layout principal de la aplicación
 * 
 * Organiza la estructura básica de la interfaz con:
 * - Header superior con navegación y búsqueda
 * - Sidebar lateral para navegación principal
 * - Área de contenido principal scrollable
 * - Player de música fijo en la parte inferior
 * - Footer de página
 * 
 * El layout es responsive y se adapta automáticamente según:
 * - Tamaño de pantalla (mobile/desktop)
 * - Estado de reproducción (ajusta padding para evitar overlap)
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {React.ReactNode} props.children - Contenido a renderizar en el área principal
 * @param {boolean} [props.showSearch=true] - Controla la visibilidad de la barra de búsqueda en el Header
 * @returns {JSX.Element} Layout principal completo
 * 
 * @example
 * // Uso básico con contenido
 * <MainLayout>
 *   <HomePage />
 * </MainLayout>
 * 
 * @example
 * // Layout sin barra de búsqueda
 * <MainLayout showSearch={false}>
 *   <ArtistProfile />
 * </MainLayout>
 * 
 * @example
 * // Layout con contenido que requiere scroll
 * <MainLayout>
 *   <div className="h-2000">
 *     Contenido largo con scroll
 *   </div>
 * </MainLayout>
 */
const MainLayout = ({ children, showSearch = true }) => {
  /**
   * @hook useSpotify - Hook para obtener estado de Spotify
   * @property {Object} currentPlayback - Estado actual de reproducción de Spotify
   * @property {Object} currentPlayback.item - Item actualmente en reproducción (null si no hay)
   */
  const { currentPlayback } = useSpotify();
  
  /**
   * @const {boolean} hasActivePlayer - Determina si hay un elemento activo en reproducción
   * Usado para ajustar el padding del contenido y evitar superposición con el player
   */
  const hasActivePlayer = !!currentPlayback?.item;

  return (
    /**
     * Contenedor raíz del layout
     * - Altura completa de la ventana
     * - Fondo oscuro con tema consistente
     * - Flexbox column para estructura vertical
     * - Overflow hidden para manejar scroll interno
     */
    <div className="flex flex-col h-screen bg-[#050511] text-white overflow-hidden">
      
      {/* Header superior */}
      <Header showSearch={showSearch} />
      
      {/* Área principal: Sidebar + Contenido */}
      <div className="flex flex-1 overflow-hidden p-2 gap-2">
        
        {/* 1. Sidebar (visible solo en desktop) */}
        <div className="hidden md:flex w-[350px] flex-shrink-0 h-full">
          <Sidebar />
        </div>

        {/* 2. Contenedor de contenido principal */}
        <div className="flex-1 bg-[#0f0f1e] rounded-lg overflow-hidden flex flex-col relative shadow-2xl shadow-black/50">
          
          {/* 
            Contenido principal scrollable
            - Flex-1 para ocupar espacio disponible
            - Scroll personalizado con estilos de scrollbar
            - Padding inferior condicional basado en estado del player
          */}
          <main 
            className={`
              flex-1 overflow-y-auto 
              scrollbar-thin scrollbar-thumb-purple-900/40 scrollbar-track-transparent 
              hover:scrollbar-thumb-purple-600/60 
              ${hasActivePlayer ? 'pb-28' : 'pb-6'}
            `}
          >
            {/* Contenido proporcionado por el consumidor */}
            <div className="p-6">
              {children}
            </div>
            
            {/* Footer de la página */}
            <Footer />
          </main>
          
          {/* 
            3. Player de música fijo
            - Se posiciona dentro del contenedor de contenido
            - Se mantiene visible sobre el contenido
            - Ajusta dinámicamente según estado de reproducción
          */}
          <Player />
          
        </div>
      </div>
    </div>
  );
};

export default MainLayout;