import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { MapPin, Save, X } from 'lucide-react';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const MODE_LABELS = {
  DRIVING: 'en carro',
  WALKING: 'a pie',
  BICYCLING: 'en bicicleta',
  TRANSIT: 'en bus',
};

const SAVED_PLACES = {
  centro: { name: 'Parque Águeda Gallardo (Centro)', lat: 7.37641, lng: -72.64822 },
  uni: { name: 'Universidad de Pamplona (Campus principal)', lat: 7.38595, lng: -72.65 },
};

const CITY_BOUNDS = {
  north: 7.39,
  south: 7.36,
  east: -72.63,
  west: -72.67,
};

const MapPage = () => {
  const navigate = useNavigate();

  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerUsuario = useRef(null);
  const markerDestino = useRef(null);
  const distanceService = useRef(null);
  const AdvancedMarkerElementRef = useRef(null);
  const PinElementRef = useRef(null);

  const [mapError, setMapError] = useState(null);
  const [infoText, setInfoText] = useState('Cargando mapa...');
  const [currentMode, setCurrentMode] = useState('DRIVING');
  const [userPos, setUserPos] = useState(null);
  const [savedPlaceValue, setSavedPlaceValue] = useState('');

  const [savedPoints, setSavedPoints] = useState([]);
  const [loadingPoints, setLoadingPoints] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [newPointTitle, setNewPointTitle] = useState('');
  const [tempMarkerPos, setTempMarkerPos] = useState(null);
  const [savedMarkers, setSavedMarkers] = useState([]);

  const navFilters = [
    { label: 'Todo', path: '/', isActive: false },
    { label: 'Música', path: '/music', isActive: false },
    { label: 'Foro', path: '/forum', isActive: false },
    { label: 'Mapa', path: '/map', isActive: true }
  ];

  const getAuthToken = () => {
    const t = localStorage.getItem('access_token');
    return t && t !== 'undefined' && t !== 'null' ? t : null;
  };

  const fetchSavedPoints = async () => {
    setLoadingPoints(true);
    try {
      const token = getAuthToken();
      if (!token) {
        setSavedPoints([]);
        setInfoText('⚠️ No hay token. Inicia sesión de nuevo.');
        return [];
      }

      const response = await fetch(`${API_BASE_URL}/core/map/points/`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        const detail =
          typeof payload === 'object'
            ? (payload.detail || payload.error || JSON.stringify(payload))
            : payload;

        setInfoText(`Error al cargar puntos (${response.status}): ${detail || 'Sin detalle'}`);
        setSavedPoints([]);
        return [];
      }

      const results = payload?.results || [];
      setSavedPoints(results);
      return results;
    } catch (error) {
      console.error('Error:', error);
      setInfoText('Error de conexión al cargar puntos');
      setSavedPoints([]);
      return [];
    } finally {
      setLoadingPoints(false);
    }
  };

  const savePoint = async (title, lat, lng) => {
    const token = getAuthToken();

    if (!token) {
      setInfoText('⚠️ No hay access_token. Inicia sesión de nuevo.');
      return null;
    }

    const nLat = Number(lat);
    const nLng = Number(lng);
    const safeTitle = (title || '').trim() || 'Ubicación guardada';

    if (Number.isNaN(nLat) || Number.isNaN(nLng)) {
      setInfoText('⚠️ Coordenadas inválidas');
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/core/map/points/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ title: safeTitle, lat: nLat, lng: nLng }),
      });

      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        const detail =
          typeof payload === 'object'
            ? (payload.detail || payload.error || JSON.stringify(payload))
            : payload;

        setInfoText(`Error al guardar (${response.status}): ${detail || 'Sin detalle'}`);
        return null;
      }

      setInfoText(`✓ Ubicación "${safeTitle}" guardada`);
      await fetchSavedPoints();
      return payload;
    } catch (error) {
      console.error('Error:', error);
      setInfoText('Error de conexión al guardar');
      return null;
    }
  };

  const toLatLngLiteral = (pos) => {
    if (!pos) return null;
    if (typeof pos.lat === 'function' && typeof pos.lng === 'function') return { lat: pos.lat(), lng: pos.lng() };
    if (typeof pos.lat === 'number' && typeof pos.lng === 'number') return { lat: pos.lat, lng: pos.lng };
    return null;
  };

  const calcularDistanciaYTiempo = (origenLatLng, destinoLatLng, mode) => {
    if (!distanceService.current || !window.google) return;

    const options = {
      origins: [origenLatLng],
      destinations: [destinoLatLng],
      travelMode: mode,
      unitSystem: window.google.maps.UnitSystem.METRIC,
    };

    if (mode === 'TRANSIT') {
      options.transitOptions = { modes: [window.google.maps.TransitMode.BUS] };
    }

    distanceService.current.getDistanceMatrix(options, (response, status) => {
      if (status !== 'OK') {
        setInfoText('Error API: ' + status);
        return;
      }
      const elemento = response?.rows?.[0]?.elements?.[0];
      if (!elemento || elemento.status !== 'OK') {
        setInfoText('Ruta no encontrada para este modo de viaje.');
        return;
      }
      setInfoText(`Distancia: ${elemento.distance.text} · Tiempo ${MODE_LABELS[mode]}: ${elemento.duration.text}.`);
    });
  };

  const createSavedPointMarker = (point) => {
    if (!mapInstance.current || !AdvancedMarkerElementRef.current || !PinElementRef.current) return null;

    const pinVerde = new PinElementRef.current({
      background: "#10b981",
      borderColor: "#065f46",
      glyphColor: "white",
    });

    const marker = new AdvancedMarkerElementRef.current({
      map: mapInstance.current,
      position: { lat: point.lat, lng: point.lng },
      title: point.title,
      content: pinVerde.element,
    });

    marker.addListener('click', () => {
      const pos = { lat: point.lat, lng: point.lng };
      if (markerDestino.current) markerDestino.current.position = pos;
      if (userPos) calcularDistanciaYTiempo(userPos, pos, currentMode);
      else setInfoText(`Destino: ${point.title}`);
    });

    return marker;
  };

  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY) {
      setMapError('Falta la API Key de Google Maps.');
      return;
    }

    const initMapLogic = async () => {
      if (mapInstance.current) return;
      if (!mapRef.current) return;

      try {
        const { Map } = await window.google.maps.importLibrary("maps");
        const { AdvancedMarkerElement, PinElement } = await window.google.maps.importLibrary("marker");

        AdvancedMarkerElementRef.current = AdvancedMarkerElement;
        PinElementRef.current = PinElement;

        const centro = { lat: 7.3757, lng: -72.648 };

        mapInstance.current = new Map(mapRef.current, {
          zoom: 14,
          center: centro,
          mapId: "DEMO_MAP_ID",
          restriction: { latLngBounds: CITY_BOUNDS, strictBounds: true },
          streetViewControl: false,
          fullscreenControl: true,
          clickableIcons: false,
        });

        distanceService.current = new window.google.maps.DistanceMatrixService();

        markerDestino.current = new AdvancedMarkerElement({
          map: mapInstance.current,
          position: centro,
          title: 'Destino',
        });

        mapInstance.current.addListener('click', (e) => {
          if (!e.latLng || !markerDestino.current) return;
          markerDestino.current.position = { lat: e.latLng.lat(), lng: e.latLng.lng() };
        });

        setInfoText('Mapa listo. Carga tus puntos guardados o explora.');

        const points = await fetchSavedPoints();
        const markers = points.map(point => createSavedPointMarker(point)).filter(Boolean);
        setSavedMarkers(markers);
      } catch (error) {
        console.error("Error inicializando el mapa:", error);
        setMapError("Error al inicializar el mapa: " + error.message);
      }
    };

    const loadGoogleMapsScript = () => {
      (function(g){var h,a,k,p="The Google Maps JavaScript API",c="google",l="importLibrary",q="__ib__",m=document,b=window;b=b[c]||(b[c]={});var d=b.maps||(b.maps={}),r=new Set,e=new URLSearchParams,u=()=>h||(h=new Promise(async(f,n)=>{await (a=m.createElement("script"));e.set("libraries",[...r]+"");for(k in g)e.set(k.replace(/[A-Z]/g,t=>"_"+t[0].toLowerCase()),g[k]);e.set("callback",c+".maps."+q);a.src=`https://maps.${c}apis.com/maps/api/js?`+e;d[q]=f;a.onerror=()=>h=n(Error(p+" could not load."));a.nonce=m.querySelector("script[nonce]")?.nonce||"";m.head.append(a)}));d[l]?console.warn(p+" only loads once. Ignoring:",g):d[l]=(f,...n)=>r.add(f)&&u().then(()=>d[l](f,...n))})({
        key: GOOGLE_MAPS_API_KEY,
        v: "weekly",
      });
    };

    if (!window.google || !window.google.maps || !window.google.maps.importLibrary) {
      loadGoogleMapsScript();
    }

    initMapLogic();
  }, []);

  useEffect(() => {
    if (!mapInstance.current) return;

    savedMarkers.forEach(marker => { marker.map = null; });

    const newMarkers = savedPoints.map(point => createSavedPointMarker(point)).filter(Boolean);
    setSavedMarkers(newMarkers);
  }, [savedPoints]);

  useEffect(() => {
    if (!mapInstance.current || !window.google) return;

    window.google.maps.event.clearListeners(mapInstance.current, 'click');

    mapInstance.current.addListener('click', (e) => {
      if (!e.latLng) return;

      const destinoLatLng = { lat: e.latLng.lat(), lng: e.latLng.lng() };

      if (markerDestino.current) markerDestino.current.position = destinoLatLng;

      setSavedPlaceValue('');

      if (userPos) calcularDistanciaYTiempo(userPos, destinoLatLng, currentMode);
      else setInfoText('Destino marcado. Pulsa "Usar mi ubicación actual".');
    });

    const destino = toLatLngLiteral(markerDestino.current?.position);
    if (userPos && destino) calcularDistanciaYTiempo(userPos, destino, currentMode);
  }, [userPos, currentMode]);

  const handleLocalizarUsuario = () => {
    if (!navigator.geolocation) {
      setInfoText('Tu navegador no soporta geolocalización.');
      return;
    }
    setInfoText('Obteniendo ubicación...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (!mapInstance.current) return;

        const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserPos(newPos);

        const pinAzul = new PinElementRef.current({
          background: "#3b82f6",
          borderColor: "#1e3a8a",
          glyphColor: "white",
        });

        if (markerUsuario.current) {
          markerUsuario.current.position = newPos;
        } else {
          markerUsuario.current = new AdvancedMarkerElementRef.current({
            map: mapInstance.current,
            position: newPos,
            title: 'Tú',
            content: pinAzul.element,
          });
        }

        mapInstance.current.setCenter(newPos);
        setInfoText('Ubicación encontrada.');

        const destino = toLatLngLiteral(markerDestino.current?.position);
        if (destino) calcularDistanciaYTiempo(newPos, destino, currentMode);
      },
      (err) => setInfoText(`Error de ubicación: ${err.message}`)
    );
  };

  const handleSavedPlaceChange = (e) => {
    const key = e.target.value;
    setSavedPlaceValue(key);
    if (!key || !mapInstance.current) return;

    const place = SAVED_PLACES[key];
    const destinoLatLng = { lat: place.lat, lng: place.lng };

    if (markerDestino.current) markerDestino.current.position = destinoLatLng;

    mapInstance.current.setCenter(destinoLatLng);
    mapInstance.current.setZoom(15);

    if (userPos) calcularDistanciaYTiempo(userPos, destinoLatLng, currentMode);
    else setInfoText(`Lugar "${place.name}" seleccionado.`);
  };

  const handleSaveCurrentLocation = () => {
    if (!markerDestino.current || !markerDestino.current.position) {
      setInfoText('⚠️ Marca un punto en el mapa primero');
      return;
    }

    const literal = toLatLngLiteral(markerDestino.current.position);
    if (!literal) {
      setInfoText('⚠️ No se pudo leer la posición marcada');
      return;
    }

    setTempMarkerPos(literal);
    setShowSaveDialog(true);
  };

  const handleConfirmSave = async () => {
    const title = newPointTitle.trim();
    if (!title) {
      setInfoText('⚠️ Escribe un nombre para el punto');
      return;
    }

    if (!tempMarkerPos || tempMarkerPos.lat == null || tempMarkerPos.lng == null) {
      setInfoText('⚠️ No se pudo leer la posición marcada');
      return;
    }

    const result = await savePoint(title, tempMarkerPos.lat, tempMarkerPos.lng);
    if (!result) return;

    setShowSaveDialog(false);
    setNewPointTitle('');
    setTempMarkerPos(null);
  };

  const handleGoToSavedPoint = (point) => {
    if (!mapInstance.current) return;

    const pos = { lat: point.lat, lng: point.lng };
    mapInstance.current.setCenter(pos);
    mapInstance.current.setZoom(16);

    if (markerDestino.current) markerDestino.current.position = pos;

    if (userPos) calcularDistanciaYTiempo(userPos, pos, currentMode);
    else setInfoText(`Mostrando: ${point.title}`);
  };

  return (
    <MainLayout>
      <div className="flex items-center gap-3 py-2 mb-4" role="tablist">
        {navFilters.map((filter) => (
          <button
            key={filter.label}
            onClick={() => navigate(filter.path)}
            className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
              filter.isActive
                ? 'bg-white text-black'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="p-4 flex justify-center">
        <div className="w-full max-w-6xl space-y-4">
          <div className="bg-slate-950/80 rounded-2xl p-4 shadow-2xl border border-slate-700/60">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-white text-xl font-semibold">Mapa de Pamplona</h2>
              <button
                onClick={handleSaveCurrentLocation}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-full text-sm font-medium transition"
              >
                <Save size={16} />
                Guardar punto actual
              </button>
            </div>

            {mapError ? (
              <div className="bg-red-500/20 border border-red-500 text-red-100 p-4 rounded-xl text-center">
                ⚠️ {mapError}
              </div>
            ) : (
              <div className="grid lg:grid-cols-[2fr,1fr] gap-4">
                <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900 relative h-[65vh]">
                  <div ref={mapRef} className="w-full h-full" />
                </div>

                <div className="flex flex-col gap-3 max-h-[65vh] overflow-y-auto">
                  <button
                    onClick={handleLocalizarUsuario}
                    className="bg-sky-400 text-slate-950 rounded-full px-4 py-2 font-medium shadow-lg hover:bg-sky-300 transition"
                  >
                    📍 Usar mi ubicación actual
                  </button>

                  <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-3">
                    <label className="text-xs uppercase text-slate-400 block mb-1">Lugares rápidos</label>
                    <select
                      value={savedPlaceValue}
                      onChange={handleSavedPlaceChange}
                      className="w-full px-3 py-2 rounded-full bg-slate-950 border border-slate-700 text-sm text-slate-100"
                    >
                      <option value="">Selecciona...</option>
                      {Object.entries(SAVED_PLACES).map(([key, place]) => (
                        <option key={key} value={key}>{place.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-3">
                    <label className="text-xs uppercase text-slate-400 block mb-1">Modo de viaje</label>
                    <div className="flex flex-wrap gap-2">
                      {Object.keys(MODE_LABELS).map((mode) => (
                        <button
                          key={mode}
                          onClick={() => setCurrentMode(mode)}
                          className={`px-3 py-1 rounded-full border text-xs transition ${
                            currentMode === mode
                              ? 'bg-slate-100 text-slate-900 font-bold border-white'
                              : 'bg-slate-900 text-slate-300 border-slate-600'
                          }`}
                        >
                          {MODE_LABELS[mode]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-3">
                    <div className="text-xs uppercase text-slate-400 mb-1">Estado</div>
                    <div className="text-sm font-medium text-sky-200">{infoText}</div>
                  </div>

                  <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-3">
                    <div className="text-xs uppercase text-slate-400 mb-2 flex items-center justify-between">
                      <span>Mis ubicaciones guardadas</span>
                      {loadingPoints && <span className="text-sky-400">Cargando...</span>}
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {savedPoints.length === 0 ? (
                        <p className="text-slate-500 text-sm italic">No tienes puntos guardados aún</p>
                      ) : (
                        savedPoints.map((point) => (
                          <button
                            key={point.id}
                            onClick={() => handleGoToSavedPoint(point)}
                            className="w-full flex items-center gap-2 bg-slate-950 hover:bg-slate-800 p-2 rounded-lg transition text-left"
                          >
                            <MapPin size={16} className="text-emerald-400 flex-shrink-0" />
                            <span className="text-sm text-slate-200 flex-1 truncate">{point.title}</span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showSaveDialog && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white text-lg font-semibold">Guardar ubicación</h3>
              <button
                onClick={() => setShowSaveDialog(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <input
              type="text"
              value={newPointTitle}
              onChange={(e) => setNewPointTitle(e.target.value)}
              placeholder="Ej: Mi casa, Gimnasio, Restaurante favorito..."
              className="w-full px-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white mb-4"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleConfirmSave()}
            />

            <div className="flex gap-3">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmSave}
                className="flex-1 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition font-medium"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default MapPage;