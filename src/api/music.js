import api from './axios';

/**
 * Servicio completo para gestión de música, integración con Spotify y biblioteca personal
 * Incluye operaciones para canciones, artistas, playlists, favoritos, búsqueda y más
 */
export const musicService = {
  // ==========================================
  // CANCIONES (Songs) - Gestión de pistas musicales
  // ==========================================
  
  /**
   * Obtiene todas las canciones disponibles con filtros opcionales
   * @param {Object} [params={}] - Parámetros de filtrado y paginación
   * @returns {Promise<Array>} Lista de canciones
   * @endpoint GET /api/music/songs/
   */
  getAllSongs: async (params = {}) => {
    const response = await api.get('/api/music/songs/', { params });
    return response.data;
  },

  /**
   * Obtiene los detalles de una canción específica
   * @param {number|string} id - ID de la canción
   * @returns {Promise<Object>} Detalles completos de la canción
   * @endpoint GET /api/music/songs/{id}/
   */
  getSongById: async (id) => {
    const response = await api.get(`/api/music/songs/${id}/`);
    return response.data;
  },

  // ==========================================
  // ARTISTAS (Artists) - Gestión de artistas musicales
  // ==========================================
  
  /**
   * Obtiene todos los artistas disponibles en la biblioteca
   * @returns {Promise<Array>} Lista de artistas
   * @endpoint GET /api/music/artists/
   */
  getAllArtists: async () => {
    const response = await api.get('/api/music/artists/');
    return response.data;
  },

  /**
   * Obtiene los detalles de un artista específico
   * @param {number|string} id - ID del artista
   * @returns {Promise<Object>} Detalles completos del artista
   * @endpoint GET /api/music/artists/{id}/
   */
  getArtistById: async (id) => {
    const response = await api.get(`/api/music/artists/${id}/`);
    return response.data;
  },

  /**
   * Obtiene las canciones más populares de un artista
   * @param {number|string} artistId - ID del artista
   * @returns {Promise<Array>} Lista de canciones más populares
   * @endpoint GET /api/music/artists/{artistId}/top_tracks/
   */
  getArtistTopTracks: async (artistId) => {
    const response = await api.get(`/api/music/artists/${artistId}/top_tracks/`);
    return response.data;
  },

  /**
   * Obtiene los álbumes de un artista específico
   * @param {number|string} artistId - ID del artista
   * @returns {Promise<Array>} Lista de álbumes del artista
   * @endpoint GET /api/music/artists/{artistId}/albums/
   */
  getArtistAlbums: async (artistId) => {
    const response = await api.get(`/api/music/artists/${artistId}/albums/`);
    return response.data;
  },

  /**
   * Obtiene los artistas marcados como favoritos por el usuario actual
   * @returns {Promise<Array>} Lista de artistas favoritos
   * @endpoint GET /api/music/favorites/artists/
   */
  getFavoriteArtists: async () => {
    const response = await api.get('/api/music/favorites/artists/');
    return response.data;
  },

  // ==========================================
  // PLAYLISTS - Gestión de listas de reproducción personales
  // ==========================================
  
  /**
   * Obtiene todas las playlists del usuario actual
   * @returns {Promise<Array>} Lista de playlists del usuario
   * @endpoint GET /api/music/playlists/
   */
  getMyPlaylists: async () => {
    const response = await api.get('/api/music/playlists/');
    return response.data;
  },

  /**
   * Obtiene los detalles y canciones de una playlist específica
   * @param {number|string} id - ID de la playlist
   * @returns {Promise<Object>} Detalles y canciones de la playlist
   * @endpoint GET /api/music/playlists/{id}/
   */
  getPlaylistDetails: async (id) => {
    const response = await api.get(`/api/music/playlists/${id}/`);
    return response.data;
  },

  /**
   * Crea una nueva playlist
   * @param {Object} data - Datos de la nueva playlist
   * @param {string} data.name - Nombre de la playlist
   * @param {string} [data.description] - Descripción opcional
   * @param {boolean} [data.public] - Visibilidad pública
   * @returns {Promise<Object>} Playlist creada
   * @endpoint POST /api/music/playlists/
   */
  createPlaylist: async (data) => {
    const response = await api.post('/api/music/playlists/', data);
    return response.data;
  },

  /**
   * Añade una canción a una playlist existente
   * @param {number|string} playlistId - ID de la playlist
   * @param {number|string} songId - ID de la canción a añadir
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/music/playlists/{playlistId}/add_song/
   */
  addSongToPlaylist: async (playlistId, songId) => {
    const response = await api.post(`/api/music/playlists/${playlistId}/add_song/`, { 
      song_id: songId 
    });
    return response.data;
  },

  /**
   * Elimina una canción de una playlist
   * @param {number|string} playlistId - ID de la playlist
   * @param {number|string} songId - ID de la canción a eliminar
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/music/playlists/{playlistId}/remove_song/
   */
  removeSongFromPlaylist: async (playlistId, songId) => {
    const response = await api.post(`/api/music/playlists/${playlistId}/remove_song/`, { 
      song_id: songId 
    });
    return response.data;
  },

  /**
   * Elimina una playlist completamente
   * @param {number|string} id - ID de la playlist a eliminar
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint DELETE /api/music/playlists/{id}/
   */
  deletePlaylist: async (id) => {
    const response = await api.delete(`/api/music/playlists/${id}/`);
    return response.data;
  },

  // ==========================================
  // FAVORITOS (Likes) - Gestión de contenido favorito
  // ==========================================
  
  /**
   * Obtiene todas las canciones marcadas como favoritas por el usuario
   * @returns {Promise<Array>} Lista de canciones favoritas
   * @endpoint GET /api/music/favorites/songs/
   */
  getFavoriteSongs: async () => {
    const response = await api.get('/api/music/favorites/songs/');
    return response.data;
  },

  /**
   * Marca una canción como favorita
   * @param {number|string} songId - ID de la canción a marcar como favorita
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/music/favorites/songs/
   */
  addFavoriteSong: async (songId) => {
    const response = await api.post('/api/music/favorites/songs/', { song_id: songId });
    return response.data;
  },

  /**
   * Elimina una canción de favoritos
   * @param {number|string} songId - ID de la canción a quitar de favoritos
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint DELETE /api/music/favorites/songs/
   */
  removeFavoriteSong: async (songId) => {
    const response = await api.delete('/api/music/favorites/songs/', { 
      data: { song_id: songId } 
    });
    return response.data;
  },

  // ==========================================
  // ÁLBUMES - Gestión de álbumes musicales
  // ==========================================
  
  /**
   * Obtiene todos los álbumes disponibles
   * @returns {Promise<Array>} Lista de álbumes
   * @endpoint GET /api/music/albums/
   */
  getAllAlbums: async () => {
    const response = await api.get('/api/music/albums/');
    return response.data;
  },

  /**
   * Obtiene los detalles de un álbum específico
   * @param {number|string} id - ID del álbum
   * @returns {Promise<Object>} Detalles completos del álbum
   * @endpoint GET /api/music/albums/{id}/
   */
  getAlbumById: async (id) => {
    const response = await api.get(`/api/music/albums/${id}/`);
    return response.data;
  },

  /**
   * Obtiene las canciones de un álbum específico
   * @param {number|string} albumId - ID del álbum
   * @returns {Promise<Array>} Lista de canciones del álbum
   * @endpoint GET /api/music/albums/{albumId}/tracks/
   */
  getAlbumTracks: async (albumId) => {
    const response = await api.get(`/api/music/albums/${albumId}/tracks/`);
    return response.data;
  },

  // ==========================================
  // BÚSQUEDA - Funcionalidades de búsqueda en la biblioteca
  // ==========================================
  
  /**
   * Búsqueda completa en la biblioteca musical
   * @param {string} query - Término de búsqueda
   * @param {string} [type='track,artist,album,playlist'] - Tipos de contenido a buscar
   * @param {number} [limit=20] - Número máximo de resultados
   * @returns {Promise<Object>} Resultados de búsqueda organizados por tipo
   * @endpoint GET /api/music/search/
   */
  search: async (query, type = 'track,artist,album,playlist', limit = 20) => {
    const response = await api.get('/api/music/search/', {
      params: { 
        q: query, 
        type, 
        limit 
      }
    });
    return response.data;
  },

  /**
   * Búsqueda específica en la biblioteca de Spotify
   * @param {string} query - Término de búsqueda
   * @param {string} [type='track'] - Tipo de contenido a buscar en Spotify
   * @returns {Promise<Object>} Resultados de búsqueda desde Spotify
   * @endpoint GET /api/music/search/
   */
  searchSpotify: async (query, type = 'track') => {
    const response = await api.get('/api/music/search/', {
      params: { q: query, type }
    });
    return response.data;
  },

  // ==========================================
  // SINCRONIZACIÓN - Sincronización con servicios externos
  // ==========================================
  
  /**
   * Sincroniza la biblioteca local con Spotify
   * @param {Object} [options={}] - Opciones de sincronización
   * @returns {Promise<Object>} Resultado del proceso de sincronización
   * @endpoint POST /api/music/sync/
   */
  syncSpotify: async (options = {}) => {
    const response = await api.post('/api/music/sync/', options);
    return response.data;
  },

  // ==========================================
  // RECIENTES / HISTORIAL - Gestión de reproducción reciente
  // ==========================================
  
  /**
   * Obtiene el historial de reproducción reciente
   * @param {number} [limit=20] - Número máximo de elementos a obtener
   * @returns {Promise<Array>} Lista de reproducciones recientes
   * @endpoint GET /api/music/recent/
   */
  getRecentlyPlayed: async (limit = 20) => {
    const response = await api.get('/api/music/recent/', {
      params: { limit }
    });
    return response.data;
  },

  /**
   * Añade una canción al historial de reproducción reciente
   * @param {number|string} songId - ID de la canción reproducida
   * @returns {Promise<Object>} Resultado de la operación
   * @endpoint POST /api/music/recent/
   */
  addToRecentlyPlayed: async (songId) => {
    const response = await api.post('/api/music/recent/', { song_id: songId });
    return response.data;
  },

  // ==========================================
  // RECOMENDACIONES - Sistema de recomendaciones
  // ==========================================
  
  /**
   * Obtiene recomendaciones musicales personalizadas
   * @param {Object} [params={}] - Parámetros para las recomendaciones
   * @param {string} [params.seed_tracks] - IDs de canciones semilla
   * @param {string} [params.seed_artists] - IDs de artistas semilla
   * @param {string} [params.seed_genres] - Géneros semilla
   * @returns {Promise<Array>} Lista de canciones recomendadas
   * @endpoint GET /api/music/recommendations/
   */
  getRecommendations: async (params = {}) => {
    const response = await api.get('/api/music/recommendations/', { params });
    return response.data;
  },

  // ==========================================
  // ESTADÍSTICAS Y REPORTES - Análisis de hábitos musicales
  // ==========================================
  
  /**
   * Obtiene estadísticas de escucha del usuario
   * @returns {Promise<Object>} Estadísticas de reproducción
   * @endpoint GET /api/music/stats/
   */
  getListeningStats: async () => {
    const response = await api.get('/api/music/stats/');
    return response.data;
  },

  /**
   * Obtiene los elementos más escuchados del usuario
   * @param {string} [type='tracks'] - Tipo de elementos ('tracks' o 'artists')
   * @param {string} [time_range='short_term'] - Período de tiempo ('short_term', 'medium_term', 'long_term')
   * @param {number} [limit=10] - Número máximo de elementos
   * @returns {Promise<Array>} Lista de elementos más escuchados
   * @endpoint GET /api/music/top/
   */
  getTopItems: async (type = 'tracks', time_range = 'short_term', limit = 10) => {
    const response = await api.get('/api/music/top/', {
      params: { type, time_range, limit }
    });
    return response.data;
  },

  // ==========================================
  // REPRODUCCIÓN - Información técnica de reproducción
  // ==========================================
  
  /**
   * Obtiene las características de audio de una canción
   * @param {number|string} songId - ID de la canción
   * @returns {Promise<Object>} Características técnicas (danceability, energy, tempo, etc.)
   * @endpoint GET /api/music/songs/{songId}/audio_features/
   */
  getAudioFeatures: async (songId) => {
    const response = await api.get(`/api/music/songs/${songId}/audio_features/`);
    return response.data;
  },

  // ==========================================
  // CATEGORÍAS Y GÉNEROS - Gestión por géneros musicales
  // ==========================================
  
  /**
   * Obtiene todos los géneros musicales disponibles
   * @returns {Promise<Array>} Lista de géneros
   * @endpoint GET /api/music/genres/
   */
  getGenres: async () => {
    const response = await api.get('/api/music/genres/');
    return response.data;
  },

  /**
   * Obtiene canciones por género musical
   * @param {number|string} genreId - ID del género
   * @returns {Promise<Array>} Lista de canciones del género especificado
   * @endpoint GET /api/music/genres/{genreId}/songs/
   */
  getSongsByGenre: async (genreId) => {
    const response = await api.get(`/api/music/genres/${genreId}/songs/`);
    return response.data;
  },

    /**
   * Obtiene las playlists que contienen una canción específica
   * @param {string|number} songId - ID de la canción
   * @returns {Promise<{song_id: string, playlist_ids: Array}>}
   */
  getSongPlaylists: async (songId) => {
    const response = await api.get(`/api/music/songs/${songId}/playlists/`);
    return response.data;
  },

    /**
   * Agrega una canción a una playlist
   * @param {string|number} playlistId - ID de la playlist
   * @param {string|number} songId - ID de la canción (Spotify ID o PK)
   */
  addSongToPlaylist: async (playlistId, songId) => {
    try {
      const response = await api.post(`/api/music/playlists/${playlistId}/add_song/`, {
        song_id: songId
      });
      return response.data;
    } catch (error) {
      console.error('Error agregando canción:', error.response?.data);
      throw error;
    }
  },
  
  /**
   * Elimina una canción de una playlist
   * @param {string|number} playlistId - ID de la playlist
   * @param {string|number} songId - ID de la canción (Spotify ID o PK)
   */
  removeSongFromPlaylist: async (playlistId, songId) => {
    try {
      const response = await api.post(`/api/music/playlists/${playlistId}/remove_song/`, {
        song_id: songId
      });
      return response.data;
    } catch (error) {
      console.error('Error eliminando canción:', error.response?.data);
      throw error;
    }
  },
  
  /**
   * Obtiene las playlists que contienen una canción específica
   * @param {string|number} songId - ID de la canción
   * @returns {Promise<{song_id: string, playlist_ids: Array}>}
   */
  getSongPlaylists: async (songId) => {
    try {
      const response = await api.get(`/api/music/songs/${songId}/playlists/`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo playlists:', error);
      // Retornar array vacío en caso de error para no romper la UI
      return { song_id: songId, playlist_ids: [] };
    }
  },
};