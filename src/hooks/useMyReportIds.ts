import { useState } from 'react';

const KEY = 'si.myReportIds';

export function readMyReportIds(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function addMyReportId(id: string): void {
  const ids = readMyReportIds();
  if (ids.includes(id)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids, id]));
  } catch {
    // Storage may be full or blocked. The report is still saved in the database.
  }
}

export function useMyReportIds(): string[] {
  const [ids] = useState(readMyReportIds);
  return ids;
}
