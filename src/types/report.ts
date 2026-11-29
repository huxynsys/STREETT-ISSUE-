export type Status = 'pending' | 'in_progress' | 'resolved';

export type Category =
  | 'pothole'
  | 'garbage'
  | 'water_leak'
  | 'streetlight'
  | 'drainage'
  | 'sewerage'
  | 'public_infrastructure';

export interface Report {
  id: string;
  report_number: string;
  title: string;
  description: string;
  category: Category;
  image_url: string;
  latitude: number;
  longitude: number;
  status: Status;
  created_at: string;
  updated_at: string;
}

export interface ReportUpdate {
  id: string;
  report_id: string;
  status: Status;
  comment: string;
  evidence_url: string | null;
  created_at: string;
}

export interface ReportFilters {
  category?: Category;
  status?: Status;
}

export interface Stats {
  total: number;
  pending: number;
  in_progress: number;
  resolved: number;
}

export interface NewReport {
  title: string;
  description: string;
  category: Category;
  latitude: number;
  longitude: number;
  file: File;
}
