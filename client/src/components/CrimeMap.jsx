import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet.heat';
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';

const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function HeatLayer({ crimes }) {
  const map = useMap();

  useEffect(() => {
    if (!crimes.length) return undefined;
    const layer = L.heatLayer(
      crimes.map((crime) => [Number(crime.latitude), Number(crime.longitude), Number(crime.severity || 1)]),
      { radius: 28, blur: 22, maxZoom: 17 }
    ).addTo(map);
    return () => layer.remove();
  }, [crimes, map]);

  return null;
}

function FitBounds({ crimes }) {
  const map = useMap();
  useEffect(() => {
    if (crimes.length) {
      map.fitBounds(crimes.map((crime) => [crime.latitude, crime.longitude]), { padding: [32, 32], maxZoom: 13 });
    }
  }, [crimes, map]);
  return null;
}

export default function CrimeMap({ crimes, hotspots }) {
  const center = useMemo(() => {
    if (!crimes.length) return [40.7128, -74.006];
    return [crimes[0].latitude, crimes[0].longitude];
  }, [crimes]);

  return (
    <div className="h-[420px] overflow-hidden rounded-lg border border-slate-200 bg-white md:h-full">
      <MapContainer center={center} zoom={12} scrollWheelZoom>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FitBounds crimes={crimes} />
        <HeatLayer crimes={crimes} />
        {crimes.map((crime) => (
          <Marker key={crime.id} position={[crime.latitude, crime.longitude]} icon={markerIcon}>
            <Popup>
              <strong>{crime.crime_type}</strong>
              <br />
              {crime.area}
              <br />
              {new Date(crime.occurred_at).toLocaleString()}
            </Popup>
          </Marker>
        ))}
        {hotspots.map((spot) => (
          <CircleMarker key={spot.id} center={[spot.latitude, spot.longitude]} radius={16 + spot.incidentCount} pathOptions={{ color: '#b91c1c', fillColor: '#ef4444', fillOpacity: 0.28 }}>
            <Popup>
              <strong>Hotspot</strong>
              <br />
              {spot.incidentCount} incidents
              <br />
              {spot.areas.join(', ')}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
