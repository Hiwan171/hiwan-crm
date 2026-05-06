import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useData } from '../context/DataContext';

const leafletCss = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const markerIcon = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const markerIcon2x = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png';
const markerShadow = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const brazilUrl = 'https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson';
const coordinateCacheKey = 'hiwan_city_coordinates';
const defaultCenter = [-18.5, -44.5];
const defaultZoom = 6;

const LOCAL_CITY_COORDINATES = {
  'belo horizonte|mg': [-19.9167, -43.9333],
  'uberlandia|mg': [-18.9113, -48.2622],
  'contagem|mg': [-19.9322, -44.0539],
  'juiz de fora|mg': [-21.7665, -43.3502],
  'betim|mg': [-19.9678, -44.1983],
  'nova lima|mg': [-19.9856, -43.8504],
  'sete lagoas|mg': [-19.4658, -44.2467],
  'ipatinga|mg': [-19.4681, -42.5367],
  'montes claros|mg': [-16.735, -43.8617],
  'uberaba|mg': [-19.7472, -47.9392],
  'governador valadares|mg': [-18.8511, -41.9492],
  'divinopolis|mg': [-20.1428, -44.887],
  'santa luzia|mg': [-19.7697, -43.8514],
  'pocos de caldas|mg': [-21.7892, -46.5625],
  'ibirite|mg': [-20.0219, -44.0594],
  'patos de minas|mg': [-18.5789, -46.5181],
  'pouso alegre|mg': [-22.2297, -45.9372],
  'teofilo otoni|mg': [-17.8572, -41.5103],
  'barbacena|mg': [-21.2258, -43.7736],
  'sabara|mg': [-19.8906, -43.8122],
  'varginha|mg': [-21.5514, -45.4303],
  'conselheiro lafaiete|mg': [-20.66, -43.785],
  'vespasiano|mg': [-19.69, -43.923],
  'itabira|mg': [-19.6197, -43.2269],
  'araguari|mg': [-18.6475, -48.1883],
  'itajuba|mg': [-22.4247, -45.4528],
  'passos|mg': [-20.7189, -46.6092],
  'paracatu|mg': [-17.2222, -46.8742],
  'muriae|mg': [-21.1306, -42.3664],
  'caratinga|mg': [-19.79, -42.1386],
  'ituiutaba|mg': [-18.9689, -49.465],
  'araxa|mg': [-19.5911, -46.9422],
  'lavras|mg': [-21.2444, -45.0006],
  'timoteo|mg': [-19.5833, -42.6436],
  'itauna|mg': [-20.0767, -44.5772],
  'unai|mg': [-16.3575, -46.9061],
  'manhuacu|mg': [-20.2575, -42.0342],
  'alfenas|mg': [-21.4286, -45.9469],
  'vicosa|mg': [-20.7539, -42.8817],
  'campestre|mg': [-21.7108, -46.2458],
  'mariana|mg': [-20.3778, -43.4161],
  'ouro preto|mg': [-20.3853, -43.5036],
  'abaete|mg': [-19.1558, -45.4464],
  'iguatama|mg': [-20.1747, -45.7119],
  'formiga|mg': [-20.4639, -45.4264],
  'bambui|mg': [-20.0064, -45.9769],
  'arcos|mg': [-20.2828, -45.54],
  'pains|mg': [-20.3606, -45.66],
  'dores do indaia|mg': [-19.46, -45.5],
  'luz|mg': [-19.8, -45.68],
  'bom despacho|mg': [-19.73, -45.25],
  'nova serrana|mg': [-19.87, -44.98],
  'para de minas|mg': [-19.85, -44.6],
  'congonhas|mg': [-20.485, -43.8569],
  'ouro branco|mg': [-20.5211, -43.6917],
  'sao joao del rei|mg': [-21.1356, -44.2611],
  'tiradentes|mg': [-21.11, -44.17],
  'sao paulo|sp': [-23.5505, -46.6333],
  'rio de janeiro|rj': [-22.9068, -43.1729],
  'brasilia|df': [-15.7939, -47.8828],
};

function normalizeLocationPart(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getLocationKey(city, state) {
  const cityKey = normalizeLocationPart(city);
  const stateKey = normalizeLocationPart(state);
  return stateKey ? `${cityKey}|${stateKey}` : cityKey;
}

function toCoordinatePair(value) {
  if (Array.isArray(value) && value.length === 2) {
    const coordinates = value.map(Number);
    return coordinates.every(Number.isFinite) ? coordinates : null;
  }

  if (value && typeof value === 'object') {
    const lat = Number(value.lat ?? value.latitude);
    const lng = Number(value.lng ?? value.lon ?? value.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null;
  }

  return null;
}

function isCoordinateInBrazil(coordinates) {
  const [lat, lng] = coordinates;
  return lat >= -34 && lat <= 6 && lng >= -75 && lng <= -30;
}

function getEntityCoordinates(entity) {
  if (!entity) return null;

  return (
    toCoordinatePair(entity.coordinates) ||
    toCoordinatePair(entity.locationCoordinates) ||
    toCoordinatePair(entity.geo) ||
    toCoordinatePair({
      lat: entity.lat ?? entity.latitude,
      lng: entity.lng ?? entity.lon ?? entity.longitude,
    })
  );
}

function getLocalCoordinates(city, state) {
  return (
    LOCAL_CITY_COORDINATES[getLocationKey(city, state)] ||
    LOCAL_CITY_COORDINATES[getLocationKey(city, 'MG')] ||
    null
  );
}

function readCoordinateCache() {
  try {
    const cachedCoordinates = JSON.parse(localStorage.getItem(coordinateCacheKey) || '{}');
    return Object.fromEntries(
      Object.entries(cachedCoordinates).filter(([, coordinates]) => Array.isArray(coordinates))
    );
  } catch {
    return {};
  }
}

function writeCoordinateCache(cache) {
  try {
    localStorage.setItem(coordinateCacheKey, JSON.stringify(cache));
  } catch {
    // Cache failure should never block the map.
  }
}

async function geocodeLocation(location, signal) {
  const query = [location.name, location.state, 'Brasil'].filter(Boolean).join(', ');
  const params = new URLSearchParams({
    format: 'jsonv2',
    addressdetails: '0',
    limit: '1',
    q: query,
  });

  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) return null;

  const results = await response.json();
  const coordinates = toCoordinatePair(results?.[0] ? [results[0].lat, results[0].lon] : null);
  return coordinates && isCoordinateInBrazil(coordinates) ? coordinates : null;
}

function MarkerBounds({ markers }) {
  const map = useMap();

  useEffect(() => {
    if (markers.length === 0) {
      map.setView(defaultCenter, defaultZoom, { animate: false });
      return;
    }

    const markerCoordinates = markers.map(marker => marker.coordinates);
    if (markerCoordinates.length === 1) {
      map.setView(markerCoordinates[0], 8, { animate: false });
      return;
    }

    map.fitBounds(markerCoordinates, {
      animate: false,
      maxZoom: 8,
      padding: [36, 36],
    });
  }, [map, markers]);

  return null;
}

const WorldMap = () => {
  const { pipeline, companies } = useData();
  const [geoData, setGeoData] = useState(null);
  const [coordinateCache, setCoordinateCache] = useState(readCoordinateCache);

  useEffect(() => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = leafletCss;
      document.head.appendChild(link);
    }

    fetch(brazilUrl)
      .then(res => res.json())
      .then(data => setGeoData(data))
      .catch(err => console.error('Error loading GeoJSON:', err));
  }, []);

  const closedLocations = useMemo(() => {
    const companyByName = new Map(
      (companies || []).map(company => [normalizeLocationPart(company.name), company])
    );
    const locations = new Map();

    (pipeline.fechado?.cards || []).forEach(card => {
      const relatedCompany = companyByName.get(normalizeLocationPart(card.company));
      const city = String(card.city || relatedCompany?.city || '').trim();
      const state = String(card.state || relatedCompany?.state || '').trim();

      if (!city) return;

      const key = getLocationKey(city, state);
      const current = locations.get(key) || {
        key,
        name: city,
        state,
        count: 0,
        deals: [],
        coordinates: null,
      };

      current.count += 1;
      current.deals.push(card.title);
      current.coordinates =
        current.coordinates ||
        getEntityCoordinates(card) ||
        getEntityCoordinates(relatedCompany) ||
        getLocalCoordinates(city, state);

      locations.set(key, current);
    });

    return Array.from(locations.values());
  }, [companies, pipeline]);

  useEffect(() => {
    const unresolvedLocations = closedLocations.filter(location => {
      const hasCachedResult = Object.prototype.hasOwnProperty.call(coordinateCache, location.key);
      return !location.coordinates && !hasCachedResult;
    });

    if (unresolvedLocations.length === 0) return undefined;

    const controller = new AbortController();
    let isActive = true;

    async function resolveCoordinates() {
      const nextCoordinates = {};

      for (const location of unresolvedLocations) {
        try {
          nextCoordinates[location.key] = await geocodeLocation(location, controller.signal);
        } catch (error) {
          if (error.name === 'AbortError') return;
          nextCoordinates[location.key] = null;
        }
      }

      if (!isActive || Object.keys(nextCoordinates).length === 0) return;

      setCoordinateCache(prev => {
        const next = { ...prev, ...nextCoordinates };
        const persistentCoordinates = Object.fromEntries(
          Object.entries(next).filter(([, coordinates]) => Array.isArray(coordinates))
        );
        writeCoordinateCache(persistentCoordinates);
        return next;
      });
    }

    resolveCoordinates();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [closedLocations, coordinateCache]);

  const dynamicMarkers = useMemo(() => closedLocations
    .map(location => ({
      ...location,
      coordinates: location.coordinates || coordinateCache[location.key],
    }))
    .filter(location => Array.isArray(location.coordinates)), [closedLocations, coordinateCache]);

  const mgStyle = (feature) => {
    const isMG = feature.properties.sigla === 'MG' || feature.properties.name === 'Minas Gerais';
    return {
      fillColor: isMG ? '#FF6B2B' : 'transparent',
      weight: isMG ? 2 : 0.5,
      opacity: isMG ? 1 : 0.2,
      color: isMG ? '#FF6B2B' : 'rgba(255,255,255,0.2)',
      fillOpacity: isMG ? 0.3 : 0,
    };
  };

  return (
    <div style={{ width: '100%', height: '100%', minHeight: '380px', background: '#111', position: 'relative' }}>
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: '380px', width: '100%' }}
        scrollWheelZoom={true}
      >
        <MarkerBounds markers={dynamicMarkers} />

        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {geoData && (
          <GeoJSON
            data={geoData}
            style={mgStyle}
          />
        )}

        {dynamicMarkers.map(location => (
          <Marker key={location.key} position={location.coordinates}>
            <Popup>
              <div style={{ color: '#000', fontSize: '12px', minWidth: 150 }}>
                <strong style={{ fontSize: '14px' }}>{location.name}</strong>
                {location.state && <span> - {location.state}</span>}
                <br />
                <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                  {location.count} {location.count === 1 ? 'Contrato Fechado' : 'Contratos Fechados'}
                </span>
                {location.deals.length > 0 && (
                  <div style={{ marginTop: 6 }}>
                    {location.deals.slice(0, 3).map(deal => (
                      <div key={deal}>• {deal}</div>
                    ))}
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div style={{
        position: 'absolute',
        top: 10,
        left: 50,
        zIndex: 1000,
        pointerEvents: 'none',
      }}>
        <div style={{ background: 'rgba(0,0,0,0.8)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: '8px' }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Visualização Detalhada</div>
          <div style={{ fontSize: '12px', color: '#fff', fontWeight: 700 }}>Minas Gerais, Brasil</div>
        </div>
      </div>
    </div>
  );
};

export default WorldMap;
