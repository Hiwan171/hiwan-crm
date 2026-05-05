import React from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Use CDN CSS to ensure it's loaded
const leafletCss = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";

// Fix for default marker icons using CDN URLs
const markerIcon = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png";
const markerIcon2x = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png";
const markerShadow = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const brazilUrl = "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson";

const markers = [
  { name: "Belo Horizonte", coordinates: [-19.9167, -43.9333], color: "var(--accent)", value: "1.242" },
  { name: "Uberlândia", coordinates: [-18.9113, -48.2622], color: "var(--info)", value: "532" },
  { name: "Contagem", coordinates: [-19.9322, -44.0539], color: "var(--success)", value: "414" },
];

const WorldMap = () => {
  const [geoData, setGeoData] = React.useState(null);

  React.useEffect(() => {
    // Add CSS dynamically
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
      .catch(err => console.error("Error loading GeoJSON:", err));
  }, []);

  const mgStyle = (feature) => {
    const isMG = feature.properties.sigla === "MG" || feature.properties.name === "Minas Gerais";
    return {
      fillColor: isMG ? "#FF6B2B" : "transparent",
      weight: isMG ? 2 : 0.5,
      opacity: isMG ? 1 : 0.2,
      color: isMG ? "#FF6B2B" : "rgba(255,255,255,0.2)",
      fillOpacity: isMG ? 0.3 : 0,
    };
  };

  return (
    <div style={{ width: "100%", height: "100%", minHeight: "380px", background: "#111", position: "relative" }}>
      <MapContainer 
        center={[-18.5, -44.5]} 
        zoom={6} 
        style={{ height: "380px", width: "100%" }}
        scrollWheelZoom={true}
      >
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

        {markers.map((city) => (
          <Marker key={city.name} position={city.coordinates}>
            <Popup>
              <div style={{ color: '#000', fontSize: '12px' }}>
                <strong style={{ fontSize: '14px' }}>{city.name}</strong><br/>
                <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{city.value} vendas</span>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Detail Label Overlay */}
      <div style={{ 
        position: "absolute", 
        top: 10, 
        left: 50, 
        zIndex: 1000,
        pointerEvents: "none"
      }}>
        <div style={{ background: "rgba(0,0,0,0.8)", border: "1px solid var(--border)", padding: "6px 12px", borderRadius: "8px" }}>
          <div style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase" }}>Visualização Detalhada</div>
          <div style={{ fontSize: "12px", color: "#fff", fontWeight: 700 }}>Minas Gerais, Brasil</div>
        </div>
      </div>
    </div>
  );
};

export default WorldMap;
