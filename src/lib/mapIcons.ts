import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import type { Status } from '../types/report';

// Leaflet's default icon path breaks under Vite, so the images are imported explicitly.
export const pinIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Full class names so Tailwind can see them.
const DOT_CLASS: Record<Status, string> = {
  pending: 'bg-status-pending',
  in_progress: 'bg-status-in-progress',
  resolved: 'bg-status-resolved',
};

// A glyph per status, so the marker never relies on colour alone.
const GLYPH: Record<Status, string> = {
  pending: '!',
  in_progress: '…',
  resolved: '✓',
};

export function statusIcon(status: Status): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<span class="flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface text-xs font-bold leading-none text-surface shadow ${DOT_CLASS[status]}">${GLYPH[status]}</span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}
