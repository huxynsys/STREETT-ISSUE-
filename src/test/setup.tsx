import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.unstubAllEnvs();
});

// Leaflet needs a real browser layout. Component tests use these plain stand-ins.
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children?: ReactNode }) => <div data-testid="map">{children}</div>,
  TileLayer: () => null,
  Marker: ({ icon, children }: { icon?: { options?: { html?: string } }; children?: ReactNode }) => (
    <div data-testid="marker" data-html={icon?.options?.html ?? ''}>
      {children}
    </div>
  ),
  Popup: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  useMap: () => ({ setView: () => undefined, getZoom: () => 13 }),
  useMapEvents: () => null,
}));
