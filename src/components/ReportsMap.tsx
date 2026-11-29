import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { categoryLabel } from '../lib/categories';
import { statusIcon } from '../lib/mapIcons';
import type { Report } from '../types/report';
import { DEFAULT_CENTER, TILE_ATTRIBUTION, TILE_URL } from '../lib/mapConfig';
import { StatusBadge } from './StatusBadge';

interface Props {
  reports: readonly Report[];
  /** Show a popup with a details link on each marker. */
  popups?: boolean;
  className?: string;
}

export function ReportsMap({ reports, popups = true, className = 'h-96 w-full rounded-lg border border-line' }: Props) {
  const single = reports.length === 1 ? reports[0] : null;
  const center: [number, number] = single ? [single.latitude, single.longitude] : DEFAULT_CENTER;

  return (
    <MapContainer center={center} zoom={single ? 16 : 12} scrollWheelZoom={false} className={className}>
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      {reports.map((report) => (
        <Marker
          key={report.id}
          position={[report.latitude, report.longitude]}
          icon={statusIcon(report.status)}
        >
          {popups && (
            <Popup>
              <div className="space-y-1">
                <p className="font-semibold">{report.title}</p>
                <p className="text-xs">{categoryLabel(report.category)}</p>
                <StatusBadge status={report.status} />
                <p>
                  <Link to={`/reports/${report.id}`} className="text-brand underline">
                    View details
                  </Link>
                </p>
              </div>
            </Popup>
          )}
        </Marker>
      ))}
    </MapContainer>
  );
}
