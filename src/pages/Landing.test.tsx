import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as reports from '../services/reports';
import { Landing } from './Landing';

vi.mock('../services/reports');

const renderLanding = () =>
  render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>,
  );

describe('Landing', () => {
  it('renders the hero, steps and the seven categories', async () => {
    vi.mocked(reports.getStats).mockResolvedValue({ total: 12, pending: 4, in_progress: 5, resolved: 3 });
    renderLanding();

    expect(screen.getByRole('link', { name: 'Report an Issue' })).toHaveAttribute('href', '/report');
    expect(screen.getByRole('heading', { name: 'How it works' })).toBeInTheDocument();
    for (const step of ['Report', 'Review', 'Fix']) {
      expect(screen.getByRole('heading', { level: 3, name: step })).toBeInTheDocument();
    }
    const categories = screen.getByRole('list', { name: 'Issue categories' });
    expect(within(categories).getAllByRole('listitem')).toHaveLength(7);
    expect(await screen.findByText('12')).toBeInTheDocument();
  });

  it('shows impact numbers from the database', async () => {
    vi.mocked(reports.getStats).mockResolvedValue({ total: 12, pending: 4, in_progress: 5, resolved: 3 });
    renderLanding();
    expect(await screen.findByText('12')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('still renders and shows dashes when the stats read fails', async () => {
    vi.mocked(reports.getStats).mockRejectedValue(new Error('offline'));
    renderLanding();
    expect(reports.getStats).toHaveBeenCalled();
    await act(async () => {}); // let the rejected promise settle
    expect(screen.getAllByText('—')).toHaveLength(3);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Report an Issue' })).toBeInTheDocument();
  });
});
