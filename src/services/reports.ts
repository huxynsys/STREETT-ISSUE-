import { STATUSES } from '../lib/status';
import { generateReportNumber } from '../lib/reportNumber';
import type { Category, NewReport, Report, ReportFilters, Stats } from '../types/report';
import { uploadImage } from './storage';
import { supabase } from './supabase';
import { insertInitialUpdate } from './updates';

const UNIQUE_VIOLATION = '23505';
const MAX_NUMBER_ATTEMPTS = 3;

export async function createReport(input: NewReport): Promise<Report> {
  const imageUrl = await uploadImage(input.file, 'reports');

  for (let attempt = 0; attempt < MAX_NUMBER_ATTEMPTS; attempt += 1) {
    const { data, error } = await supabase
      .from('reports')
      .insert({
        report_number: generateReportNumber(),
        title: input.title,
        description: input.description,
        category: input.category,
        image_url: imageUrl,
        latitude: input.latitude,
        longitude: input.longitude,
      })
      .select()
      .single();

    if (!error && data) {
      const report = data as Report;
      try {
        await insertInitialUpdate(report.id);
      } catch {
        // The report is saved. A missing first history row must not make the citizen submit twice.
      }
      return report;
    }
    if (error?.code !== UNIQUE_VIOLATION) {
      throw new Error(`Could not save the report: ${error?.message ?? 'unknown error'}`);
    }
  }
  throw new Error('Could not create a unique report ID. Please try again.');
}

export async function listReports(filters: ReportFilters = {}): Promise<Report[]> {
  let query = supabase.from('reports').select('*').order('created_at', { ascending: false });
  if (filters.category) query = query.eq('category', filters.category);
  if (filters.status) query = query.eq('status', filters.status);
  const { data, error } = await query;
  if (error) throw new Error(`Could not load reports: ${error.message}`);
  return (data ?? []) as Report[];
}

export async function listReportsByIds(ids: string[]): Promise<Report[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .in('id', ids)
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Could not load your reports: ${error.message}`);
  return (data ?? []) as Report[];
}

export async function getReport(id: string): Promise<Report | null> {
  const { data, error } = await supabase.from('reports').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(`Could not load the report: ${error.message}`);
  return (data as Report | null) ?? null;
}

export async function getReportByNumber(reportNumber: string): Promise<Report | null> {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('report_number', reportNumber.trim().toUpperCase())
    .maybeSingle();
  if (error) throw new Error(`Could not look up the report: ${error.message}`);
  return (data as Report | null) ?? null;
}

export async function getStats(): Promise<Stats> {
  // One head-only count per status, so the numbers are not capped by the row limit.
  const [pending, in_progress, resolved] = await Promise.all(
    STATUSES.map(async (status) => {
      const { count, error } = await supabase
        .from('reports')
        .select('*', { count: 'exact', head: true })
        .eq('status', status);
      if (error) throw new Error(`Could not load statistics: ${error.message}`);
      return count ?? 0;
    }),
  );
  return { total: pending + in_progress + resolved, pending, in_progress, resolved };
}

/** Open (not resolved) reports of one category, for the duplicate warning. */
export async function listOpenReportsByCategory(category: Category): Promise<Report[]> {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('category', category)
    .neq('status', 'resolved')
    .limit(500);
  if (error) throw new Error(`Could not check nearby reports: ${error.message}`);
  return (data ?? []) as Report[];
}
