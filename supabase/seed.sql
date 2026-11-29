-- Optional demo data. Run in the Supabase SQL editor AFTER 001_init.sql.
-- Images are placeholders from placehold.co. Replace them with real uploads if you have wifi worries.
-- Safe to re-run: rows are keyed by report_number.

insert into public.reports
  (report_number, title, description, category, image_url, latitude, longitude, status, created_at, updated_at)
values
  ('SI-20260301-P0T1', 'Deep pothole on Mall Road', 'Large pothole in the left lane near the bus stop. Cars swerve to avoid it.', 'pothole',
   'https://placehold.co/800x600?text=Pothole', 31.5497, 74.3436, 'pending', now() - interval '6 days', now() - interval '6 days'),
  ('SI-20260301-G4RB', 'Overflowing garbage bins', 'Bins have not been collected for a week and waste is spilling onto the road.', 'garbage',
   'https://placehold.co/800x600?text=Garbage', 31.5204, 74.3587, 'in_progress', now() - interval '5 days', now() - interval '2 days'),
  ('SI-20260301-W4T3', 'Water pipe leaking', 'Clean water runs down the street all day from a broken joint.', 'water_leak',
   'https://placehold.co/800x600?text=Water+leak', 31.5820, 74.3294, 'resolved', now() - interval '9 days', now() - interval '1 day'),
  ('SI-20260301-L1GT', 'Streetlight out near the park', 'The light has been dark for two weeks and the path feels unsafe at night.', 'streetlight',
   'https://placehold.co/800x600?text=Streetlight', 31.5120, 74.3410, 'pending', now() - interval '3 days', now() - interval '3 days'),
  ('SI-20260301-D8RN', 'Blocked drain after rain', 'Water pools at the crossing because the drain is full of mud.', 'drainage',
   'https://placehold.co/800x600?text=Drain', 31.4697, 74.2728, 'pending', now() - interval '2 days', now() - interval '2 days'),
  ('SI-20260301-P0T2', 'Pothole near the school gate', 'Second pothole close to the school entrance. Children cross here.', 'pothole',
   'https://placehold.co/800x600?text=Pothole+2', 31.5499, 74.3438, 'in_progress', now() - interval '4 days', now() - interval '1 day')
on conflict (report_number) do nothing;

insert into public.report_updates (report_id, status, comment, evidence_url, created_at)
select r.id, u.status, u.comment, u.evidence_url, u.created_at
from public.reports r
join (
  values
    ('SI-20260301-P0T1', 'pending',     'Report submitted.', null, now() - interval '6 days'),
    ('SI-20260301-G4RB', 'pending',     'Report submitted.', null, now() - interval '5 days'),
    ('SI-20260301-G4RB', 'in_progress', 'Collection crew assigned for Thursday.', null, now() - interval '2 days'),
    ('SI-20260301-W4T3', 'pending',     'Report submitted.', null, now() - interval '9 days'),
    ('SI-20260301-W4T3', 'in_progress', 'Water department notified.', null, now() - interval '5 days'),
    ('SI-20260301-W4T3', 'resolved',    'Pipe joint replaced and the road cleaned.', 'https://placehold.co/800x600?text=After+photo', now() - interval '1 day'),
    ('SI-20260301-L1GT', 'pending',     'Report submitted.', null, now() - interval '3 days'),
    ('SI-20260301-D8RN', 'pending',     'Report submitted.', null, now() - interval '2 days'),
    ('SI-20260301-P0T2', 'pending',     'Report submitted.', null, now() - interval '4 days'),
    ('SI-20260301-P0T2', 'in_progress', 'Repair scheduled with the roads team.', null, now() - interval '1 day')
) as u(report_number, status, comment, evidence_url, created_at)
  on u.report_number = r.report_number
where not exists (
  select 1 from public.report_updates x where x.report_id = r.id and x.status = u.status
);
