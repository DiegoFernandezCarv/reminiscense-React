import { useState, useCallback } from 'react';
import { musicService } from '../api/music';
import { spotifyService } from '../api/spotify';

/**
 * useAlbumCard Hook
 * 
 * Hook personalizado para manejar la lógica de interacción de AlbumCard
 * - Manejo de favoritos
 * - Reproducción de álbumes
 * - Navegación
 * 
 * @param {Object} options
 * @param {Function} options.onNavigate - Callback para navegación
 * @returns {Object} Funciones y estados para AlbumCard
 */
const useAlbumCard = ({ onNavigate } = {}) => {
  const [favoriteAlbums, setFavoriteAlbums] = useState(new Set());
  const [loadingAlbums, setLoadingAlbums] = useState(new Set());

  // Manejar clic en álbum
  const handleAlbumClick = useCallback((album) => {
    if (onNavigate) {
      onNavigate(`/album/${album.id}`);
    } else {
      window.location.href = `/album/${album.id}`;
    }
  }, [onNavigate]);

  // Manejar reproducción de álbum
  const handlePlayAlbum = useCallback(async (album) => {
    try {
      // Si el álbum tiene URI de Spotify, usar el servicio de Spotify
      if (album.uri?.startsWith('spotify:album:')) {
        await spotifyService.play({ context_uri: album.uri });
      } else {
        // Alternativa: cargar y reproducir las canciones del álbum
        const tracks = await musicService.getAlbumTracks(album.id);
        if (tracks?.length > 0) {
          const uris = tracks.map(track => track.uri).filter(uri => uri);
          if (uris.length > 0) {
            await spotifyService.play({ uris });
          }
        }
      }
    } catch (error) {
      console.error('Error al reproducir álbum:', error);
    }
  }, []);

  // Manejar favoritos
  const handleToggleFavorite = useCallback(async (album) => {
    const albumId = album.id;
    
    // Evitar múltiples clics rápidos
    if (loadingAlbums.has(albumId)) return;
    
    setLoadingAlbums(prev => new Set([...prev, albumId]));
    
    try {
      const isCurrentlyFavorite = favoriteAlbums.has(albumId);
      
      if (isCurrentlyFavorite) {
        // Quitar de favoritos
        await musicService.removeFavoriteAlbum?.(albumId);
        setFavoriteAlbums(prev => {
          const next = new Set(prev);
          next.delete(albumId);
          return next;
        });
      } else {
        // Agregar a favoritos
        await musicService.addFavoriteAlbum?.(albumId);
        setFavoriteAlbums(prev => new Set([...prev, albumId]));
      }
    } catch (error) {
      console.error('Error al manejar favoritos del álbum:', error);
    } finally {
      setLoadingAlbums(prev => {
        const next = new Set(prev);
        next.delete(albumId);
        return next;
      });
    }
  }, [favoriteAlbums, loadingAlbums]);

  // Verificar si un álbum es favorito
  const isAlbumFavorite = useCallback((albumId) => {
    return favoriteAlbums.has(albumId);
  }, [favoriteAlbums]);

  return {
    handleAlbumClick,
    handlePlayAlbum,
    handleToggleFavorite,
    isAlbumFavorite,
    loadingAlbums
  };
};

export default useAlbumCard;