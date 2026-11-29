import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as reports from '../services/reports';
import { supabase } from '../services/supabase';
import { chain, storageStub } from '../test/mockSupabase';
import { makeImage, makeReport } from '../test/fixtures';
import { AdminReportDetail } from './AdminReportDetail';

vi.mock('../services/reports');
vi.mock('../services/supabase', () => ({ supabase: { from: vi.fn(), storage: { from: vi.fn() } } }));

function setup(status: 'pending' | 'in_progress' | 'resolved') {
  vi.mocked(reports.getReport).mockResolvedValue(makeReport({ status }));
  // report_updates: history reads and inserts. reports: the guarded status update.
  const updatesTable = chain({ data: [], error: null });
  const reportsTable = chain({ data: [{ id: 'r1' }], error: null });
  vi.mocked(supabase.from).mockImplementation(
    ((table: string) => (table === 'report_updates' ? updatesTable : reportsTable)) as never,
  );
  vi.mocked(supabase.storage.from).mockReturnValue(storageStub() as never);
  render(
    <MemoryRouter initialEntries={['/admin/reports/r1']}>
      <Routes>
        <Route path="/admin/reports/:id" element={<AdminReportDetail />} />
      </Routes>
    </MemoryRouter>,
  );
  return { updatesTable, reportsTable };
}

describe('AdminReportDetail', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the photo, description, current status and an empty history', async () => {
    setup('pending');
    expect(await screen.findByRole('heading', { level: 1, name: 'Deep pothole on Mall Road' })).toBeInTheDocument();
    expect(screen.getByAltText('Photo of Deep pothole on Mall Road')).toBeInTheDocument();
    expect(screen.getByText('Large pothole near the bus stop.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Move to In progress' })).toBeInTheDocument();
    expect(await screen.findByText('No updates yet.')).toBeInTheDocument();
  });

  it('blocks a status change without a comment', async () => {
    const { updatesTable, reportsTable } = setup('pending');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Move to In progress' }));
    expect(await screen.findByText('A comment is required for every status change.')).toBeInTheDocument();
    expect(updatesTable.insert).not.toHaveBeenCalled();
    expect(reportsTable.update).not.toHaveBeenCalled();
  });

  it('changes the status with a comment and refreshes the report', async () => {
    const { updatesTable, reportsTable } = setup('pending');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Comment'), 'Crew assigned');
    await user.click(screen.getByRole('button', { name: 'Move to In progress' }));

    await waitFor(() =>
      expect(updatesTable.insert).toHaveBeenCalledWith(
        expect.objectContaining({ report_id: 'r1', status: 'in_progress', comment: 'Crew assigned' }),
      ),
    );
    expect(reportsTable.update).toHaveBeenCalledWith(expect.objectContaining({ status: 'in_progress' }));
    await waitFor(() => expect(reports.getReport).toHaveBeenCalledTimes(2));
  });

  it('needs an after photo to resolve', async () => {
    const { updatesTable } = setup('in_progress');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Comment'), 'Filled and sealed');
    await user.click(screen.getByRole('button', { name: 'Move to Resolved' }));

    expect(await screen.findByText(/after.+photo is required/)).toBeInTheDocument();
    expect(updatesTable.insert).not.toHaveBeenCalled();
  });

  it('resolves with a comment and an after photo', async () => {
    const { updatesTable } = setup('in_progress');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Comment'), 'Filled and sealed');
    await user.upload(screen.getByLabelText('After photo'), makeImage('after.jpg'));
    await user.click(screen.getByRole('button', { name: 'Move to Resolved' }));

    await waitFor(() =>
      expect(updatesTable.insert).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'resolved', evidence_url: 'https://img.test/uploaded.jpg' }),
      ),
    );
  });

  it('offers no status change once resolved', async () => {
    setup('resolved');
    expect(await screen.findByText(/No further status changes/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Move to/ })).not.toBeInTheDocument();
  });
});
