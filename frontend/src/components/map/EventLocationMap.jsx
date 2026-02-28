import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon in React/Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom ?? 15);
  }, [center, zoom, map]);
  return null;
}

export default function EventLocationMap({ location, className = '', height = '200px', showTitle = true }) {
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!location || typeof location !== 'string' || !location.trim()) {
      setLoading(false);
      setCoords(null);
      return;
    }
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location.trim())}&limit=1`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'SevaSetu-EventApp/1.0',
        },
      }
    )
      .then((r) => r.json())
      .then((data) => {
        if (data && data[0]) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          if (!isNaN(lat) && !isNaN(lon)) {
            setCoords([lat, lon]);
          } else {
            setError('Could not find location');
          }
        } else {
          setError('Location not found');
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError('Failed to load map');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [location]);

  const mapsUrl = location
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
    : null;

  if (!location?.trim()) return null;

  if (loading) {
    return (
      <div className={`rounded-lg overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center ${className}`} style={{ height }}>
        <span className="text-gray-500 text-sm">Loading map...</span>
      </div>
    );
  }

  if (error || !coords) {
    return (
      <div className={`rounded-lg border border-gray-200 bg-gray-50 p-4 ${className}`}>
        {showTitle && (
          <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <span className="text-gray-400">📍</span> {location}
          </p>
        )}
        {mapsUrl && (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-600 hover:text-emerald-700 text-sm font-medium whitespace-nowrap"
          >
            Open in Google Maps →
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      {showTitle && (
        <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
          <span className="text-gray-400">📍</span> {location}
        </p>
      )}
      <div className="rounded-lg overflow-hidden border border-gray-200" style={{ height }}>
        <MapContainer
          center={coords}
          zoom={15}
          className="h-full w-full"
          scrollWheelZoom={false}
          style={{ height: '100%', minHeight: height }}
        >
          <MapUpdater center={coords} zoom={15} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={coords}>
            <Popup>{location}</Popup>
          </Marker>
        </MapContainer>
      </div>
      {mapsUrl && (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-600 hover:text-emerald-700 text-xs font-medium mt-1.5 inline-block whitespace-nowrap"
        >
          Open in Google Maps →
        </a>
      )}
    </div>
  );
}
