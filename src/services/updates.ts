import { canTransition, STATUS_LABELS } from '../lib/status';
import type { ReportUpdate, Status } from '../types/report';
import { uploadImage } from './storage';
import { supabase } from './supabase';

export async function insertInitialUpdate(reportId: string): Promise<void> {
  const { error } = await supabase.from('report_updates').insert({
    report_id: reportId,
    status: 'pending',
    comment: 'Report submitted.',
  });
  if (error) throw new Error(`Could not save the first update: ${error.message}`);
}

export async function listUpdates(reportId: string): Promise<ReportUpdate[]> {
  const { data, error } = await supabase
    .from('report_updates')
    .select('*')
    .eq('report_id', reportId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(`Could not load the history: ${error.message}`);
  return (data ?? []) as ReportUpdate[];
}

export interface AddUpdateInput {
  reportId: string;
  currentStatus: Status;
  newStatus: Status;
  comment: string;
  evidenceFile?: File | null;
}

/**
 * Adds a history row, then moves the report to the new status.
 * Rules are checked here, before Supabase is called.
 */
export async function addUpdate(input: AddUpdateInput): Promise<void> {
  const { reportId, currentStatus, newStatus, evidenceFile } = input;
  const comment = input.comment.trim();

  if (!canTransition(currentStatus, newStatus)) {
    throw new Error(
      `A report cannot move from ${STATUS_LABELS[currentStatus]} to ${STATUS_LABELS[newStatus]}.`,
    );
  }
  if (!comment) throw new Error('A comment is required for every status change.');

  let evidenceUrl: string | null = null;
  if (newStatus === 'resolved') {
    if (!evidenceFile) throw new Error('An "after" photo is required to resolve a report.');
    evidenceUrl = await uploadImage(evidenceFile, 'evidence');
  }

  const { error: insertError } = await supabase.from('report_updates').insert({
    report_id: reportId,
    status: newStatus,
    comment,
    evidence_url: evidenceUrl,
  });
  if (insertError) throw new Error(`Could not save the update: ${insertError.message}`);

  // Match on the current status too, so a stale screen or double submit cannot apply a step twice.
  const { data: changed, error: updateError } = await supabase
    .from('reports')
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq('id', reportId)
    .eq('status', currentStatus)
    .select('id');
  if (updateError) throw new Error(`Could not change the status: ${updateError.message}`);
  if (!changed || changed.length === 0) {
    throw new Error('The report was changed by someone else. Reload the page and try again.');
  }
}
