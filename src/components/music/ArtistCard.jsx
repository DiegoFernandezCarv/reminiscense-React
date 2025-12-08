import React from 'react';
import { User } from 'lucide-react';

/**
 * Componente ArtistCard - Tarjeta visual para artistas con diseño circular y efectos interactivos
 * 
 * Características principales:
 * - Diseño circular distintivo para artistas
 * - Normalización de datos desde diferentes fuentes (backend, Spotify)
 * - Efectos hover con escala y cambios de color
 * - Fallback visual con gradiente e icono cuando no hay imagen
 * - Navegación a página de detalles del artista
 * 
 * @component
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.artist - Datos del artista
 * @param {string|number} props.artist.artist_id - ID del artista (backend)
 * @param {string|number} props.artist.id - ID alternativo del artista
 * @param {string} props.artist.name - Nombre del artista
 * @param {string} [props.artist.image_url] - URL de imagen del artista (backend)
 * @param {Array} [props.artist.images] - Array de imágenes (Spotify format)
 * @param {Function} props.onClick - Función que se ejecuta al hacer clic en la tarjeta
 * @returns {JSX.Element|null} Componente ArtistCard o null si no hay datos de artista
 * 
 * @example
 * // Uso básico
 * <ArtistCard
 *   artist={{
 *     artist_id: 123,
 *     name: 'Taylor Swift',
 *     image_url: 'https://example.com/image.jpg'
 *   }}
 *   onClick={(artistId) => navigate(`/artist/${artistId}`)}
 * />
 * 
 * @example
 * // Con datos de Spotify
 * <ArtistCard
 *   artist={{
 *     id: 'spotify:artist:123',
 *     name: 'The Weeknd',
 *     images: [{ url: 'https://spotify.com/image.jpg' }]
 *   }}
 *   onClick={handleArtistClick}
 * />
 * 
 * @example
 * // Artista sin imagen (muestra fallback)
 * <ArtistCard
 *   artist={{
 *     id: 456,
 *     name: 'Artista Desconocido'
 *   }}
 *   onClick={handleArtistClick}
 * />
 */
const ArtistCard = ({ artist, onClick }) => {
  // Validación: si no hay datos de artista, no renderizar nada
  if (!artist) return null;

  /**
   * Normalización de datos del artista
   * - Prioridad 1: artist_id (backend)
   * - Prioridad 2: id (alternativo)
   */
  const id = artist.artist_id || artist.id;
  
  /**
   * Nombre del artista
   * @type {string}
   */
  const name = artist.name;
  
  /**
   * URL de imagen del artista con prioridad:
   * 1. image_url (formato backend)
   * 2. images[0].url (formato Spotify)
   * @type {string|null}
   */
  const image = artist.image_url || artist.images?.[0]?.url;

  return (
    /**
     * Contenedor principal de la tarjeta
     * - card-gradient: Clase personalizada para gradiente de fondo
     * - Aspecto de carta con bordes redondeados
     * - Flexbox column para alineación vertical
     * - Cursor pointer para indicar interactividad
     * - Efectos de grupo para animaciones coordinadas
     */
    <div 
      onClick={() => onClick(id)}
      className="
        card-gradient 
        p-4 
        rounded-2xl 
        cursor-pointer 
        group 
        flex flex-col items-center text-center
        hover:transform hover:scale-[1.02] transition-transform duration-300
      "
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick(id);
          e.preventDefault();
        }
      }}
      aria-label={`Ver detalles de ${name}`}
    >
      {/* 
        Contenedor de imagen circular 
        - Aspecto cuadrado forzado (aspect-square)
        - Borde circular (rounded-full)
        - Sombra que cambia con hover
        - Overflow hidden para recortar imagen
        - Posición relative para efectos futuros
      */}
      <div className="
        w-full 
        aspect-square 
        mb-4 
        rounded-full 
        shadow-lg 
        overflow-hidden 
        relative 
        group-hover:shadow-purple-500/30 
        transition-shadow 
        duration-300
      ">
        {/* 
          Imagen del artista o fallback visual
          - object-cover para mantener proporciones
          - Efecto de escala al hacer hover
        */}
        {image ? (
          <img 
            src={image} 
            alt={name} 
            className="
              w-full 
              h-full 
              object-cover 
              group-hover:scale-105 
              transition-transform 
              duration-500
            " 
            loading="lazy"
            onError={(e) => {
              // Fallback en caso de error de carga de imagen
              e.target.style.display = 'none';
            }}
          />
        ) : (
          // 
          // Fallback visual cuando no hay imagen disponible
          // Gradiente sutil con icono de usuario
          // 
          <div className="
            w-full 
            h-full 
            bg-gradient-to-br 
            from-purple-900/40 
            to-blue-900/40 
            flex 
            items-center 
            justify-center
          ">
            <User size={48} className="text-white/40" />
          </div>
        )}
      </div>
      
      {/* 
        Nombre del artista
        - truncate para evitar desbordamiento
        - Cambio de color al hacer hover
      */}
      <h3 className="
        font-bold 
        text-white 
        truncate 
        w-full 
        text-base 
        group-hover:text-purple-300 
        transition-colors
      ">
        {name}
      </h3>
      
      {/* 
        Subtítulo fijo "Artista"
        - Color gris que se aclara con hover
      */}
      <p className="
        text-sm 
        text-gray-400 
        mt-1 
        group-hover:text-gray-300 
        transition-colors
      ">
        Artista
      </p>
    </div>
  );
};

export default ArtistCard;