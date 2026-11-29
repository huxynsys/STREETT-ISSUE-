import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import * as reports from '../services/reports';
import { makeImage, makeReport } from '../test/fixtures';
import { ReportForm } from './ReportForm';

vi.mock('../services/reports');
vi.mock('../components/MapPicker', () => ({
  MapPicker: ({ onChange }: { onChange: (p: { lat: number; lng: number }) => void }) => (
    <button type="button" onClick={() => onChange({ lat: 31.5204, lng: 74.3587 })}>
      Pick location
    </button>
  ),
}));

const renderForm = () =>
  render(
    <MemoryRouter>
      <ReportForm />
    </MemoryRouter>,
  );

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.upload(screen.getByLabelText('Photo'), makeImage());
  await user.selectOptions(screen.getByLabelText('Category'), 'pothole');
  await user.type(screen.getByLabelText('Title'), 'Deep pothole');
  await user.type(screen.getByLabelText('Description'), 'Near the bus stop');
  await user.click(screen.getByRole('button', { name: 'Pick location' }));
}

describe('ReportForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(reports.listOpenReportsByCategory).mockResolvedValue([]);
  });

  it('shows a message next to every invalid field and does not submit', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByRole('button', { name: 'Submit report' }));

    expect(screen.getByText('Add a photo of the problem.')).toBeInTheDocument();
    expect(screen.getByText('Choose a category.')).toBeInTheDocument();
    expect(screen.getByText('Enter a title.')).toBeInTheDocument();
    expect(screen.getByText('Describe the problem.')).toBeInTheDocument();
    expect(screen.getByText(/Pick a location/)).toBeInTheDocument();
    expect(reports.createReport).not.toHaveBeenCalled();
  });

  it('rejects a photo that is not JPEG, PNG or WebP', async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderForm();
    await user.upload(screen.getByLabelText('Photo'), makeImage('a.gif', 'image/gif'));
    expect(screen.getByText('Photo must be JPEG, PNG or WebP.')).toBeInTheDocument();
  });

  it('submits, shows the report ID and remembers it in the browser', async () => {
    vi.mocked(reports.createReport).mockResolvedValue(makeReport({ id: 'new-id', report_number: 'SI-20260102-WXYZ' }));
    const user = userEvent.setup();
    renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Submit report' }));

    expect(await screen.findByTestId('report-number')).toHaveTextContent('SI-20260102-WXYZ');
    expect(screen.getByRole('link', { name: 'Go to my dashboard' })).toHaveAttribute('href', '/dashboard');
    expect(reports.createReport).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Deep pothole', category: 'pothole', latitude: 31.5204, longitude: 74.3587 }),
    );
    expect(JSON.parse(localStorage.getItem('si.myReportIds') ?? '[]')).toEqual(['new-id']);
  });

  it('keeps the entered data and shows an error when saving fails', async () => {
    vi.mocked(reports.createReport).mockRejectedValue(new Error('Could not save the report: offline'));
    const user = userEvent.setup();
    renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Submit report' }));

    expect(await screen.findByText(/Could not save the report: offline/)).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveValue('Deep pothole');
    expect(screen.getByLabelText('Description')).toHaveValue('Near the bus stop');
    expect(screen.getByLabelText('Latitude')).toHaveValue('31.52040');
    expect(localStorage.getItem('si.myReportIds')).toBeNull();
  });

  it('warns about open same-category reports within 100 m, but still allows submit', async () => {
    const nearby = makeReport({ id: 'n1', title: 'Pothole already reported', latitude: 31.5208, longitude: 74.3587 });
    const farAway = makeReport({ id: 'n2', title: 'Far pothole', latitude: 31.53, longitude: 74.3587 });
    vi.mocked(reports.listOpenReportsByCategory).mockResolvedValue([nearby, farAway]);
    const user = userEvent.setup();
    renderForm();
    await user.selectOptions(screen.getByLabelText('Category'), 'pothole');
    await user.click(screen.getByRole('button', { name: 'Pick location' }));

    expect(await screen.findByText('Similar open reports nearby')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pothole already reported' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Far pothole' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit report' })).toBeEnabled();
  });

  it('shows no warning when nothing is nearby', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.selectOptions(screen.getByLabelText('Category'), 'pothole');
    await user.click(screen.getByRole('button', { name: 'Pick location' }));
    await waitFor(() => expect(reports.listOpenReportsByCategory).toHaveBeenCalledWith('pothole'));
    expect(screen.queryByText('Similar open reports nearby')).not.toBeInTheDocument();
  });
});
