import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as reports from '../services/reports';
import { makeReport } from '../test/fixtures';
import { Dashboard } from './Dashboard';

vi.mock('../services/reports');

const renderDashboard = () =>
  render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reports/:id" element={<p>Detail page</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe('Dashboard', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows counts and the list for the citizen’s own reports', async () => {
    localStorage.setItem('si.myReportIds', JSON.stringify(['a', 'b', 'c']));
    vi.mocked(reports.listReportsByIds).mockResolvedValue([
      makeReport({ id: 'a', title: 'First', status: 'pending' }),
      makeReport({ id: 'b', title: 'Second', status: 'in_progress' }),
      makeReport({ id: 'c', title: 'Third', status: 'resolved' }),
    ]);
    renderDashboard();

    const list = await screen.findByRole('list', { name: 'My reports' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(within(screen.getByTestId('stat-total')).getByText('3')).toBeInTheDocument();
    expect(within(screen.getByTestId('stat-pending')).getByText('1')).toBeInTheDocument();
    expect(within(screen.getByTestId('stat-in_progress')).getByText('1')).toBeInTheDocument();
    expect(within(screen.getByTestId('stat-resolved')).getByText('1')).toBeInTheDocument();
    expect(reports.listReportsByIds).toHaveBeenCalledWith(['a', 'b', 'c']);
    expect(within(list).getAllByText('SI-20260101-ABCD')).toHaveLength(3);
    expect(within(list).getByText('In progress')).toBeInTheDocument();
  });

  it('shows an empty state when the citizen has no reports', async () => {
    vi.mocked(reports.listReportsByIds).mockResolvedValue([]);
    renderDashboard();
    expect(await screen.findByText('You have no reports yet.')).toBeInTheDocument();
    expect(within(screen.getByTestId('stat-total')).getByText('0')).toBeInTheDocument();
  });

  it('shows an error state when loading fails', async () => {
    vi.mocked(reports.listReportsByIds).mockRejectedValue(new Error('Could not load your reports: offline'));
    renderDashboard();
    expect(await screen.findByRole('alert')).toHaveTextContent('offline');
  });

  it('opens a report found by its ID', async () => {
    vi.mocked(reports.listReportsByIds).mockResolvedValue([]);
    vi.mocked(reports.getReportByNumber).mockResolvedValue(makeReport({ id: 'found' }));
    const user = userEvent.setup();
    renderDashboard();
    await user.type(screen.getByLabelText('Look up a report ID'), 'si-20260101-abcd');
    await user.click(screen.getByRole('button', { name: 'Look up' }));

    expect(await screen.findByText('Detail page')).toBeInTheDocument();
    expect(reports.getReportByNumber).toHaveBeenCalledWith('si-20260101-abcd');
  });

  it('says so when no report matches the ID', async () => {
    vi.mocked(reports.listReportsByIds).mockResolvedValue([]);
    vi.mocked(reports.getReportByNumber).mockResolvedValue(null);
    const user = userEvent.setup();
    renderDashboard();
    await user.type(screen.getByLabelText('Look up a report ID'), 'si-nope');
    await user.click(screen.getByRole('button', { name: 'Look up' }));
    expect(await screen.findByText('No report found with ID SI-NOPE.')).toBeInTheDocument();
  });
});
