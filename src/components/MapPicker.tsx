import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { pinIcon } from '../lib/mapIcons';
import type { Point } from '../lib/distance';
import { DEFAULT_CENTER, TILE_ATTRIBUTION, TILE_URL } from '../lib/mapConfig';

function ClickHandler({ onPick }: { onPick: (point: Point) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function Recenter({ value }: { value: Point | null }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.setView([value.lat, value.lng], map.getZoom());
  }, [map, value?.lat, value?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

interface Props {
  value: Point | null;
  onChange: (point: Point) => void;
}

export function MapPicker({ value, onChange }: Props) {
  return (
    <MapContainer
      center={value ? [value.lat, value.lng] : DEFAULT_CENTER}
      zoom={13}
      scrollWheelZoom={false}
      className="h-64 w-full rounded-xl border border-line"
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      <ClickHandler onPick={onChange} />
      <Recenter value={value} />
      {value && <Marker position={[value.lat, value.lng]} icon={pinIcon} />}
    </MapContainer>
  );
}
