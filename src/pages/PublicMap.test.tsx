import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as reports from '../services/reports';
import { makeReport } from '../test/fixtures';
import { PublicMap } from './PublicMap';

vi.mock('../services/reports');

const renderMap = () =>
  render(
    <MemoryRouter>
      <PublicMap />
    </MemoryRouter>,
  );

describe('PublicMap', () => {
  it('shows one marker per report, coloured by status, with a details link', async () => {
    vi.mocked(reports.listReports).mockResolvedValue([
      makeReport({ id: 'a', status: 'pending' }),
      makeReport({ id: 'b', status: 'in_progress' }),
      makeReport({ id: 'c', status: 'resolved' }),
    ]);
    renderMap();

    const markers = await screen.findAllByTestId('marker');
    expect(markers).toHaveLength(3);
    expect(markers[0].dataset.html).toContain('bg-status-pending');
    expect(markers[1].dataset.html).toContain('bg-status-in-progress');
    expect(markers[2].dataset.html).toContain('bg-status-resolved');
    expect(markers[0].dataset.html).toContain('!');
    expect(markers[1].dataset.html).toContain('…');
    expect(markers[2].dataset.html).toContain('✓');
    expect(screen.getAllByRole('link', { name: 'View details' })[0]).toHaveAttribute('href', '/reports/a');
  });

  it('shows a legend with every status', async () => {
    vi.mocked(reports.listReports).mockResolvedValue([]);
    renderMap();
    const legend = screen.getByRole('group', { name: 'Legend' });
    expect(legend).toHaveTextContent('Pending');
    expect(legend).toHaveTextContent('In progress');
    expect(legend).toHaveTextContent('Resolved');
    expect(await screen.findByText('No reports to show yet.')).toBeInTheDocument();
  });

  it('shows an error state when loading fails', async () => {
    vi.mocked(reports.listReports).mockRejectedValue(new Error('Could not load reports: offline'));
    renderMap();
    expect(await screen.findByRole('alert')).toHaveTextContent('offline');
  });
});
