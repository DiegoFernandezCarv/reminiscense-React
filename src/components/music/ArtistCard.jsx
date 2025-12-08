import React from 'react';
import { User } from 'lucide-react';

const ArtistCard = ({ artist, onClick }) => {
  if (!artist) return null;

  // Mapeo de datos (backend -> frontend)
  const id = artist.artist_id || artist.id;
  const name = artist.name;
  // Si no hay imagen, usamos un placeholder o un icono
  const image = artist.image_url || artist.images?.[0]?.url;

  return (
    <div 
      onClick={() => onClick(id)}
      className="
        card-gradient 
        p-4 
        rounded-2xl 
        cursor-pointer 
        group 
        flex flex-col items-center text-center
      "
    >
      {/* Contenedor Imagen Circular */}
      <div className="w-full aspect-square mb-4 rounded-full shadow-lg overflow-hidden relative group-hover:shadow-purple-500/30 transition-shadow duration-300">
        {image ? (
          <img 
            src={image} 
            alt={name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900/40 to-blue-900/40 flex items-center justify-center">
             <User size={48} className="text-white/40" />
          </div>
        )}
      </div>
      
      {/* Nombre del Artista */}
      <h3 className="font-bold text-white truncate w-full text-base group-hover:text-purple-300 transition-colors">
        {name}
      </h3>
      
      {/* Subtítulo */}
      <p className="text-sm text-gray-400 mt-1 group-hover:text-gray-300 transition-colors">
        Artista
      </p>
    </div>
  );
};

export default ArtistCard;