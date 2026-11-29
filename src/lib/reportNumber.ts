// Characters without look-alikes (no 0/O, 1/I).
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Builds SI-YYYYMMDD-XXXX with a random 4-character suffix. Date uses UTC. */
export function generateReportNumber(
  now: Date = new Date(),
  random: () => number = Math.random,
): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += CHARS[Math.floor(random() * CHARS.length)];
  }
  return `SI-${y}${m}${d}-${suffix}`;
}
