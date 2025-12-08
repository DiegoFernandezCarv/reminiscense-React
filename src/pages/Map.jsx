import { useEffect, useRef } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Header from '../components/layout/Header';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const MapPage = () => {
  const mapRef = useRef(null);

  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY) {
      console.error('Falta VITE_GOOGLE_MAPS_API_KEY en .env');
      return;
    }

    if (!window.google) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&callback=initMapRemi`;
      script.async = true;
      window.initMapRemi = initMap;
      document.body.appendChild(script);
    } else {
      initMap();
    }

    function initMap() {
      let map;
      let markerDestino;
      let markerUsuario;
      let userPos = null;
      let distanceService;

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

      let currentMode = 'DRIVING';

      const CITY_BOUNDS = {
        north: 7.39,
        south: 7.36,
        east: -72.63,
        west: -72.67,
      };

      const mapDiv = mapRef.current;
      const centro = { lat: 7.3757, lng: -72.648 };

      map = new window.google.maps.Map(mapDiv, {
        zoom: 14,
        center: centro,
        mapTypeId: window.google.maps.MapTypeId.ROADMAP,
        restriction: { latLngBounds: CITY_BOUNDS, strictBounds: true },
        streetViewControl: false,
        fullscreenControl: true,
      });

      distanceService = new window.google.maps.DistanceMatrixService();

      const infoEl = document.getElementById('map-info');
      const savedSelect = document.getElementById('saved-place');
      const modeButtons = document.querySelectorAll('[data-mode]');

      markerDestino = new window.google.maps.Marker({
        position: centro,
        map,
        title: 'Destino (haz clic en el mapa o elige un lugar guardado)',
      });

      map.addListener('click', (e) => {
        const destinoLatLng = e.latLng;
        markerDestino.setPosition(destinoLatLng);

        if (userPos) {
          calcularDistanciaYTiempo(userPos, destinoLatLng);
        } else {
          infoEl.innerText =
            'Destino seleccionado en el mapa. Pulsa "Usar mi ubicación actual" para calcular distancia y tiempo.';
        }
      });

      window.localizarUsuario = function () {
        if (!navigator.geolocation) {
          infoEl.innerText = 'Tu navegador no soporta geolocalización.';
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            userPos = new window.google.maps.LatLng(
              pos.coords.latitude,
              pos.coords.longitude
            );

            if (markerUsuario) markerUsuario.setMap(null);

            markerUsuario = new window.google.maps.Marker({
              position: userPos,
              map,
              title: 'Tu ubicación',
              icon: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png',
            });

            map.setCenter(userPos);

            if (markerDestino && markerDestino.getPosition()) {
              calcularDistanciaYTiempo(userPos, markerDestino.getPosition());
            } else {
              infoEl.innerText =
                'Ubicación obtenida. Haz clic en el mapa o elige un lugar guardado para definir el destino.';
            }
          },
          (error) => {
            infoEl.innerText =
              'No se pudo obtener tu ubicación (' + error.message + ').';
          }
        );
      };

      window.cambiarModo = function (mode) {
        currentMode = mode;
        modeButtons.forEach((b) => b.classList.remove('active'));
        document
          .querySelector(`[data-mode="${mode}"]`)
          ?.classList.add('active');

        if (userPos && markerDestino && markerDestino.getPosition()) {
          calcularDistanciaYTiempo(userPos, markerDestino.getPosition());
        }
      };

      savedSelect?.addEventListener('change', (e) => {
        const key = e.target.value;
        if (!key) return;
        const place = SAVED_PLACES[key];
        const destinoLatLng = new window.google.maps.LatLng(
          place.lat,
          place.lng
        );
        markerDestino.setPosition(destinoLatLng);
        map.setCenter(destinoLatLng);

        if (userPos) {
          calcularDistanciaYTiempo(userPos, destinoLatLng);
        } else {
          infoEl.innerText =
            'Destino "' +
            place.name +
            '" seleccionado. Pulsa "Usar mi ubicación actual" para calcular distancia y tiempo.';
        }
      });

      function calcularDistanciaYTiempo(origenLatLng, destinoLatLng) {
        const options = {
          origins: [origenLatLng],
          destinations: [destinoLatLng],
          travelMode: currentMode,
          unitSystem: window.google.maps.UnitSystem.METRIC,
        };

        if (currentMode === 'TRANSIT') {
          options.transitOptions = {
            modes: [window.google.maps.TransitMode.BUS],
          };
        }

        distanceService.getDistanceMatrix(options, (response, status) => {
          if (status !== 'OK') {
            infoEl.innerText =
              'Error al calcular distancia/tiempo: ' + status;
            return;
          }

          const elemento = response.rows[0].elements[0];
          if (elemento.status !== 'OK') {
            infoEl.innerText =
              'No se pudo calcular ruta para ese punto.';
            return;
          }

          const distancia = elemento.distance.text;
          const duracion = elemento.duration.text;

          infoEl.innerText =
            'Distancia al punto seleccionado: ' +
            distancia +
            ' · Tiempo estimado ' +
            MODE_LABELS[currentMode] +
            ': ' +
            duracion +
            '.';
        });
      }
    }
  }, []);

  return (
    <MainLayout>
      <Header showSearch={false} />
      <div className="p-4 flex justify-center">
        <div className="w-full max-w-5xl space-y-4">
          <div className="bg-slate-950/80 rounded-2xl p-4 shadow-2xl border border-slate-700/60">
            <h2 className="text-white text-xl font-semibold mb-2">
              Mapa de Pamplona (N. de Santander)
            </h2>
            <p className="text-slate-300 text-sm mb-4">
              Haz clic en un punto de la ciudad y ve distancia y tiempo estimado
              según el modo de viaje desde tu ubicación.
            </p>

            <div className="grid md:grid-cols-[2fr,1.1fr] gap-4">
              <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
                <div
                  ref={mapRef}
                  style={{ width: '100%', height: '60vh' }}
                />
              </div>

              <div className="flex flex-col gap-3">
                <button
                  className="bg-sky-400 text-slate-950 rounded-full px-4 py-2 font-medium shadow-lg"
                  onClick={() =>
                    window.localizarUsuario && window.localizarUsuario()
                  }
                >
                  Usar mi ubicación actual
                </button>

                <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-3 text-sm text-slate-100">
                  <div className="text-xs uppercase tracking-wide text-slate-400 mb-1">
                    Lugares guardados
                  </div>
                  <select
                    id="saved-place"
                    className="w-full mt-1 px-3 py-2 rounded-full bg-slate-900 border border-slate-700 text-sm text-slate-100"
                  >
                    <option value="">Selecciona un lugar...</option>
                    <option value="centro">
                      Parque Águeda Gallardo (Centro)
                    </option>
                    <option value="uni">
                      Universidad de Pamplona (Campus principal)
                    </option>
                  </select>
                  <p className="text-xs text-slate-400 mt-1">
                    También puedes hacer clic directamente en el mapa para
                    elegir cualquier punto dentro de la ciudad.
                  </p>
                </div>

                <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-3 text-sm text-slate-100">
                  <div className="text-xs uppercase tracking-wide text-slate-400 mb-1">
                    Modo de viaje
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <button
                      type="button"
                      data-mode="DRIVING"
                      className="px-3 py-1 rounded-full border border-slate-600 text-xs bg-slate-800 text-slate-100"
                      onClick={() =>
                        window.cambiarModo && window.cambiarModo('DRIVING')
                      }
                    >
                      Carro
                    </button>
                    <button
                      type="button"
                      data-mode="WALKING"
                      className="px-3 py-1 rounded-full border border-slate-600 text-xs bg-slate-900 text-slate-300"
                      onClick={() =>
                        window.cambiarModo && window.cambiarModo('WALKING')
                      }
                    >
                      A pie
                    </button>
                    <button
                      type="button"
                      data-mode="BICYCLING"
                      className="px-3 py-1 rounded-full border border-slate-600 text-xs bg-slate-900 text-slate-300"
                      onClick={() =>
                        window.cambiarModo && window.cambiarModo('BICYCLING')
                      }
                    >
                      Bicicleta
                    </button>
                    <button
                      type="button"
                      data-mode="TRANSIT"
                      className="px-3 py-1 rounded-full border border-slate-600 text-xs bg-slate-900 text-slate-300"
                      onClick={() =>
                        window.cambiarModo && window.cambiarModo('TRANSIT')
                      }
                    >
                      Bus
                    </button>
                  </div>
                </div>

                <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-3 text-sm text-slate-100">
                  <div className="text-xs uppercase tracking-wide text-slate-400 mb-1">
                    Resultado
                  </div>
                  <div id="map-info" className="text-sm">
                    Elige un lugar guardado o haz clic en el mapa para
                    seleccionar el destino.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default MapPage;
