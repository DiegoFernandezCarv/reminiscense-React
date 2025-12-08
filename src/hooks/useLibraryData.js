import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { musicService } from '../api/music';
import toast from 'react-hot-toast';

export const useLibraryData = () => {
  const queryClient = useQueryClient();
  
  const [activeFilter, setActiveFilter] = useState('playlists');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: playlistsData, isLoading: loadingPlaylists } = useQuery({
    queryKey: ['my-playlists'],
    queryFn: musicService.getMyPlaylists,
  });

  const { data: artistsData, isLoading: loadingArtists } = useQuery({
    queryKey: ['favorite-artists'],
    queryFn: musicService.getFavoriteArtists,
  });

  const syncMutation = useMutation({
    mutationFn: () => musicService.syncSpotify({ 
        sync_playlists: true, 
        sync_top_artists: true 
    }),
    onMutate: () => toast.loading('Sincronizando...', { id: 'sync-toast' }),
    onSuccess: (data) => {
        toast.success(`Sincronizado: ${data.results?.playlists_synced || 0} playlists`, { id: 'sync-toast' });
        queryClient.invalidateQueries(['my-playlists']);
        queryClient.invalidateQueries(['favorite-artists']);
    },
    onError: () => toast.error('Error al sincronizar.', { id: 'sync-toast' })
  });

  const { cleanPlaylists, cleanArtists } = useMemo(() => {
    const rawPlaylists = Array.isArray(playlistsData) ? playlistsData : playlistsData?.results || [];
    const rawArtists = Array.isArray(artistsData) ? artistsData : artistsData?.results || [];

    const cleanPlaylists = rawPlaylists.map((p, index) => {
        const spotifyId = p.spotify_id || (p.id && p.id.length > 10 ? p.id : null); // Validación básica de ID
        const uri = p.uri || (spotifyId ? `spotify:playlist:${spotifyId}` : null);

        return {
            ...p,
            safeId: p.playlist_id || p.id || `temp-pl-${index}`,
            uiTitle: p.name || 'Sin nombre',
            uiSubtitle: `Playlist • ${p.owner || 'Tú'}`,
            uiImage: p.cover_image_url || p.image || p.image_url,
            uiType: 'playlist',
            uiPath: `/playlist/${p.playlist_id || p.id}`,
            
            // Agregamos propiedades críticas para la reproducción
            uri: uri,
            spotify_id: spotifyId,
            spotify_uri: uri
        };
    });

    const cleanArtists = rawArtists.map((item, index) => {
        const artistObj = item.artist || item;
        const artistId = artistObj.id || artistObj.pk || `temp-art-${index}`;
        return {
            ...item,
            artist: { ...artistObj, id: artistId },
            safeId: artistId,
            uiTitle: artistObj.name || 'Artista desconocido',
            uiSubtitle: 'Artista',
            uiImage: artistObj.image_url || artistObj.image,
            uiType: 'artist',
            uiPath: `/artist/${artistId}`
        };
    });

    return { cleanPlaylists, cleanArtists };
  }, [playlistsData, artistsData]);

  const displayedItems = useMemo(() => {
    let items = [];
    
    if (activeFilter === 'playlists') items = cleanPlaylists;
    else if (activeFilter === 'artists') items = cleanArtists;
    else items = [...cleanPlaylists, ...cleanArtists];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item => 
        (item.uiTitle || '').toLowerCase().includes(query) || 
        (item.uiSubtitle || '').toLowerCase().includes(query)
      );
    }

    return items.sort((a, b) => (a.uiTitle || '').localeCompare(b.uiTitle || ''));
  }, [cleanPlaylists, cleanArtists, activeFilter, searchQuery]);

  return {
    playlists: cleanPlaylists,
    artists: cleanArtists,
    displayedItems,
    activeFilter,
    toggleFilter: (f) => setActiveFilter(prev => prev === f ? null : f),
    resetFilter: () => { setActiveFilter(null); setSearchQuery(''); },
    searchQuery,
    setSearchQuery,
    isLoading: loadingPlaylists || loadingArtists,
    syncMutation
  };
};