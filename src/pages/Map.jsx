import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import Header from '../components/layout/Header';

// Configuración y constantes globales
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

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

/**
 * Componente MapPage - Interfaz de Mapa Interactivo y Rutas
 * 
 * Funcionalidades principales:
 * - Visualización de mapa de Pamplona mediante Google Maps API
 * - Geolocalización del usuario en tiempo real
 * - Cálculo de distancias y tiempos de viaje (Distance Matrix)
 * - Marcadores avanzados para origen y destino
 * - Filtros por modo de viaje (coche, pie, bici, bus)
 * - Selección rápida de lugares de interés predefinidos
 * 
 * @component
 * @returns {JSX.Element} Página del mapa interactivo
 * 
 * @example
 * // Acceso a la sección de mapas
 * navigate('/map');
 * 
 * @routing
 * - Path: `/map`
 * 
 * @features
 * - Carga dinámica del script de Google Maps (Bootstrap Loader)
 * - Uso de AdvancedMarkerElement y PinElement para UI moderna
 * - Restricción de vista a los límites de la ciudad (CITY_BOUNDS)
 * - Manejo de errores de API y geolocalización
 * 
 * @flow
 * 1. Carga asíncrona de librerías 'maps' y 'marker' de Google
 * 2. Inicialización del mapa centrado en Pamplona
 * 3. Interacción usuario: Clic en mapa o selección de lugar
 * 4. Cálculo automático de ruta si existe posición de usuario
 */
const MapPage = () => {
  const navigate = useNavigate();
  
  // Refs para instancias de Google Maps y Servicios
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerUsuario = useRef(null);
  const markerDestino = useRef(null);
  const distanceService = useRef(null);
  
  // Refs para clases de la API (Advanced Markers)
  const AdvancedMarkerElementRef = useRef(null);
  const PinElementRef = useRef(null);

  // Estados de la interfaz y lógica
  const [mapError, setMapError] = useState(null);
  const [infoText, setInfoText] = useState('Cargando mapa...');
  const [currentMode, setCurrentMode] = useState('DRIVING');
  const [userPos, setUserPos] = useState(null);
  const [savedPlaceValue, setSavedPlaceValue] = useState('');

  // ========== CONFIGURACIÓN DE NAVEGACIÓN ==========

  /**
   * Filtros de navegación superior
   * @type {Array<Object>}
   */
  const navFilters = [
    { label: 'Todo', path: '/', isActive: false },
    { label: 'Música', path: '/music', isActive: false },
    { label: 'Foro', path: '/forum', isActive: false },
    { label: 'Mapa', path: '/map', isActive: true }
  ];

  // ========== LÓGICA DEL MAPA (SERVICES) ==========

  /**
   * Calcula la distancia y tiempo entre dos puntos usando Google Distance Matrix
   * 
   * @param {Object} origenLatLng - Coordenadas de inicio
   * @param {Object} destinoLatLng - Coordenadas de destino
   * @param {string} mode - Modo de viaje (DRIVING, WALKING, etc.)
   */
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

  /**
   * Efecto de Inicialización: Carga Google Maps API y configura el mapa
   * Implementa el patrón "Bootstrap Loader" para carga dinámica
   */
  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY) {
      setMapError('Falta la API Key de Google Maps.');
      return;
    }

    const initMapLogic = async () => {
      if (mapInstance.current) return;
      if (!mapRef.current) return;

      try {
        // Importación de librerías específicas
        const { Map } = await window.google.maps.importLibrary("maps");
        const { AdvancedMarkerElement, PinElement } = await window.google.maps.importLibrary("marker");
        
        AdvancedMarkerElementRef.current = AdvancedMarkerElement;
        PinElementRef.current = PinElement;

        const centro = { lat: 7.3757, lng: -72.648 };

        // Instanciación del Mapa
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

        // Marcador inicial (Destino por defecto)
        markerDestino.current = new AdvancedMarkerElement({
          map: mapInstance.current,
          position: centro,
          title: 'Destino',
        });

        // Listener para clicks en el mapa (mueve el destino)
        mapInstance.current.addListener('click', (e) => {
           if(e.latLng && markerDestino.current) {
               markerDestino.current.position = e.latLng;
           }
        });

        setInfoText('Elige un lugar guardado o haz clic en el mapa.');

      } catch (error) {
        console.error("Error inicializando el mapa:", error);
        setMapError("Error al inicializar el mapa: " + error.message);
      }
    };

    // Google Maps Bootstrap Loader (IIFE)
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

  /**
   * Efecto Reactivo: Recalcula rutas al cambiar posición o modo
   * Actualiza el listener de clicks para invocar el cálculo de distancia
   */
  useEffect(() => {
    if (!mapInstance.current || !window.google) return;

    window.google.maps.event.clearListeners(mapInstance.current, 'click');

    mapInstance.current.addListener('click', (e) => {
      const destinoLatLng = e.latLng;
      
      if (markerDestino.current) {
        markerDestino.current.position = destinoLatLng;
      }
      
      setSavedPlaceValue('');

      if (userPos) {
        calcularDistanciaYTiempo(userPos, destinoLatLng, currentMode);
      } else {
        setInfoText('Destino marcado. Pulsa "Usar mi ubicación actual".');
      }
    });

    if (userPos && markerDestino.current && markerDestino.current.position) {
      calcularDistanciaYTiempo(userPos, markerDestino.current.position, currentMode);
    }
  }, [userPos, currentMode]);

  // ========== MANEJADORES DE EVENTOS ==========

  /**
   * Obtiene la geolocalización del navegador y actualiza el marcador del usuario
   */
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

        // Configuración visual del pin de usuario (Azul)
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

        if (markerDestino.current && markerDestino.current.position) {
          calcularDistanciaYTiempo(newPos, markerDestino.current.position, currentMode);
        }
      },
      (err) => setInfoText(`Error de ubicación: ${err.message}`)
    );
  };

  /**
   * Maneja el cambio en el selector de lugares guardados
   * @param {Event} e - Evento de cambio del select
   */
  const handleSavedPlaceChange = (e) => {
    const key = e.target.value;
    setSavedPlaceValue(key);
    if (!key || !mapInstance.current) return;

    const place = SAVED_PLACES[key];
    const destinoLatLng = { lat: place.lat, lng: place.lng };

    if (markerDestino.current) {
      markerDestino.current.position = destinoLatLng;
    }
    
    mapInstance.current.setCenter(destinoLatLng);
    mapInstance.current.setZoom(15);

    if (userPos) {
      calcularDistanciaYTiempo(userPos, destinoLatLng, currentMode);
    } else {
      setInfoText(`Lugar "${place.name}" seleccionado.`);
    }
  };

  return (
    <MainLayout>
      {/* --- 1. BARRA DE NAVEGACIÓN SUPERIOR (FILTROS) --- */}
      <div className="flex items-center gap-3 py-2 mb-4" role="tablist" aria-label="Filtros de navegación principal">
          {navFilters.map((filter) => (
            <button
              key={filter.label}
              onClick={() => navigate(filter.path)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                filter.isActive
                  ? 'bg-white text-black'
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
              role="tab"
              aria-selected={filter.isActive}
            >
              {filter.label}
            </button>
          ))}
      </div>
      
      {/* --- 2. CONTENEDOR PRINCIPAL DEL MAPA --- */}
      <div className="p-4 flex justify-center">
        <div className="w-full max-w-5xl space-y-4">
          <div className="bg-slate-950/80 rounded-2xl p-4 shadow-2xl border border-slate-700/60">
            <h2 className="text-white text-xl font-semibold mb-2">Mapa de Pamplona</h2>
            
            {mapError ? (
              <div className="bg-red-500/20 border border-red-500 text-red-100 p-4 rounded-xl text-center">
                ⚠️ {mapError}
              </div>
            ) : (
              <div className="grid md:grid-cols-[2fr,1.1fr] gap-4">
                
                {/* Visualización del Mapa */}
                <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900 relative h-[60vh]">
                   <div ref={mapRef} className="w-full h-full" />
                </div>

                {/* Sidebar de Controles */}
                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleLocalizarUsuario}
                    className="bg-sky-400 text-slate-950 rounded-full px-4 py-2 font-medium shadow-lg hover:bg-sky-300 transition"
                  >
                    Usar mi ubicación actual
                  </button>

                  {/* Selector de Lugares Guardados */}
                  <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-3">
                    <label className="text-xs uppercase text-slate-400 block mb-1">Lugares guardados</label>
                    <select
                      value={savedPlaceValue}
                      onChange={handleSavedPlaceChange}
                      className="w-full px-3 py-2 rounded-full bg-slate-950 border border-slate-700 text-sm text-slate-100"
                    >
                      <option value="">Selecciona un lugar...</option>
                      {Object.entries(SAVED_PLACES).map(([key, place]) => (
                        <option key={key} value={key}>{place.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Selector de Modo de Viaje */}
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

                  {/* Panel de Estado/Resultados */}
                  <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-3">
                    <div className="text-xs uppercase text-slate-400 mb-1">Estado</div>
                    <div className="text-sm font-medium text-sky-200">{infoText}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default MapPage;