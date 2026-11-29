import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import * as reports from './services/reports';
import * as updates from './services/updates';
import { makeReport } from './test/fixtures';

vi.mock('./services/reports');
vi.mock('./services/updates');

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('routes', () => {
  beforeEach(() => {
    vi.mocked(reports.getStats).mockResolvedValue({ total: 3, pending: 1, in_progress: 1, resolved: 1 });
    vi.mocked(reports.listReports).mockResolvedValue([]);
    vi.mocked(reports.listReportsByIds).mockResolvedValue([]);
    vi.mocked(reports.getReport).mockResolvedValue(makeReport());
    vi.mocked(updates.listUpdates).mockResolvedValue([]);
  });

  it.each([
    ['/', 'Report It. Track It. Fix It.'],
    ['/report', 'Report an issue'],
    ['/dashboard', 'My reports'],
    ['/map', 'Public map'],
    ['/admin', 'Admin sign in'],
    ['/reports/r1', 'Deep pothole on Mall Road'],
    ['/nowhere', 'Page not found'],
  ])('renders %s', async (path, heading) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it('shows the header navigation and footer on every page', async () => {
    renderAt('/report');
    expect(await screen.findByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });
});
