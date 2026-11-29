import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as reports from '../services/reports';
import { makeReport } from '../test/fixtures';
import { AdminDashboard } from './AdminDashboard';
import { AdminGate } from './AdminGate';

vi.mock('../services/reports');

const renderAdmin = () =>
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/admin" element={<AdminGate />}>
          <Route index element={<AdminDashboard />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe('Admin gate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('VITE_ADMIN_PASSCODE', 'letmein');
    vi.mocked(reports.getStats).mockResolvedValue({ total: 3, pending: 1, in_progress: 1, resolved: 1 });
    vi.mocked(reports.listReports).mockResolvedValue([]);
  });

  it('shows no data before the passcode is entered', () => {
    renderAdmin();
    expect(screen.getByRole('heading', { name: 'Admin sign in' })).toBeInTheDocument();
    expect(reports.listReports).not.toHaveBeenCalled();
    expect(reports.getStats).not.toHaveBeenCalled();
  });

  it('shows an error for a wrong passcode and keeps the data hidden', async () => {
    const user = userEvent.setup();
    renderAdmin();
    await user.type(screen.getByLabelText('Passcode'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Enter' }));
    expect(screen.getByText('Wrong passcode.')).toBeInTheDocument();
    expect(reports.listReports).not.toHaveBeenCalled();
  });

  it('refuses everyone when no passcode is configured', async () => {
    vi.stubEnv('VITE_ADMIN_PASSCODE', '');
    const user = userEvent.setup();
    renderAdmin();
    await user.click(screen.getByRole('button', { name: 'Enter' }));
    expect(screen.getByText('The admin passcode is not configured.')).toBeInTheDocument();
  });

  it('lets the right passcode through', async () => {
    const user = userEvent.setup();
    renderAdmin();
    await user.type(screen.getByLabelText('Passcode'), 'letmein');
    await user.click(screen.getByRole('button', { name: 'Enter' }));
    expect(await screen.findByRole('heading', { name: 'Admin dashboard' })).toBeInTheDocument();
  });
});

describe('Admin dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('VITE_ADMIN_PASSCODE', 'letmein');
    sessionStorage.setItem('si.admin', '1');
    vi.mocked(reports.getStats).mockResolvedValue({ total: 3, pending: 1, in_progress: 1, resolved: 1 });
    vi.mocked(reports.listReports).mockResolvedValue([
      makeReport({ id: 'a', title: 'Newest report' }),
      makeReport({ id: 'b', title: 'Older report', category: 'garbage', status: 'resolved' }),
    ]);
  });

  it('shows statistics for all reports and lists them', async () => {
    renderAdmin();
    const list = await screen.findByRole('list', { name: 'Reports' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getAllByRole('link')[0]).toHaveAttribute('href', '/admin/reports/a');
    await waitFor(() => expect(within(screen.getByTestId('stat-total')).getByText('3')).toBeInTheDocument());
    expect(within(screen.getByTestId('stat-resolved')).getByText('1')).toBeInTheDocument();
  });

  it('combines the category and status filters', async () => {
    const user = userEvent.setup();
    renderAdmin();
    await screen.findByRole('list', { name: 'Reports' });

    await user.selectOptions(screen.getByLabelText('Category'), 'pothole');
    await waitFor(() => expect(reports.listReports).toHaveBeenLastCalledWith({ category: 'pothole' }));

    await user.selectOptions(screen.getByLabelText('Status'), 'pending');
    await waitFor(() =>
      expect(reports.listReports).toHaveBeenLastCalledWith({ category: 'pothole', status: 'pending' }),
    );

    await user.selectOptions(screen.getByLabelText('Category'), '');
    await waitFor(() => expect(reports.listReports).toHaveBeenLastCalledWith({ status: 'pending' }));
  });

  it('shows an empty state when no reports match', async () => {
    vi.mocked(reports.listReports).mockResolvedValue([]);
    renderAdmin();
    expect(await screen.findByText('No reports match these filters.')).toBeInTheDocument();
  });

  it('shows an error state when loading fails', async () => {
    vi.mocked(reports.listReports).mockRejectedValue(new Error('Could not load reports: offline'));
    renderAdmin();
    expect(await screen.findByText('Could not load reports: offline')).toBeInTheDocument();
  });
});
