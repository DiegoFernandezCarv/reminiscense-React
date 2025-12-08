import React from 'react';

/**
 * Encabezado estandarizado para páginas de entidad (Álbum, Playlist, Perfil)
 * Muestra una imagen destacada, título grande, metadatos y fondo con gradiente.
 * 
 * @component
 * @param {Object} props
 * @param {string} props.coverImage - URL de la imagen de portada
 * @param {string} props.title - Título principal (Nombre del álbum/playlist)
 * @param {string} props.subtitle - Texto pequeño encima del título (ej. "ÁLBUM", "PLAYLIST")
 * @param {string} [props.description] - Descripción opcional (común en playlists)
 * @param {React.ReactNode} [props.metaData] - Elementos a mostrar debajo del título (Dueño, duración, año)
 * @param {string} [props.bgColor='from-purple-800/40'] - Color base para el gradiente de fondo
 * @param {boolean} [props.isArtist=false] - Si es true, la imagen se muestra circular (estilo perfil)
 */
const EntityHeader = ({ 
  coverImage, 
  title, 
  subtitle, 
  description, 
  metaData, 
  bgColor = 'from-purple-800/40',
  isArtist = false
}) => {
  return (
    <div className="relative mb-6 pt-10 px-8">
      {/* Fondo degradado */}
      <div className={`absolute inset-0 bg-gradient-to-b ${bgColor} via-[#121212]/40 to-[#121212] -z-10`}></div>
      
      <div className="flex flex-col md:flex-row gap-8 items-end">
        {/* Carátula */}
        <div className="shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] flex-shrink-0">
          <img 
            src={coverImage} 
            alt={title}
            className={`w-52 h-52 md:w-60 md:h-60 shadow-2xl object-cover ${isArtist ? 'rounded-full' : 'rounded-md'}`}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = isArtist ? '/default-artist.jpg' : '/default-playlist.jpg';
            }}
          />
        </div>
        
        {/* Información */}
        <div className="flex-1 text-white mb-2 min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-200">
            {subtitle}
          </span>
          
          {/* Título Responsivo con Truncate */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black mt-2 mb-4 tracking-tight break-words line-clamp-2 leading-tight">
            {title}
          </h1>
          
          {/* Descripción (Opcional) */}
          {description && (
            <p className="text-gray-300 text-sm font-medium mb-4 opacity-80 line-clamp-2 break-words max-w-2xl">
              {description}
            </p>
          )}
          
          {/* Metadatos (Fila de iconos/texto) */}
          {metaData && (
            <div className="flex items-center gap-2 text-sm font-medium flex-wrap text-gray-200">
              {metaData}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EntityHeader;