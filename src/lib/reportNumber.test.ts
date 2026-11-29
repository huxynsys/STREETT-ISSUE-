import { generateReportNumber } from './reportNumber';

describe('generateReportNumber', () => {
  it('uses the SI-YYYYMMDD-XXXX format', () => {
    const number = generateReportNumber(new Date('2026-03-07T12:00:00Z'));
    expect(number).toMatch(/^SI-20260307-[A-Z2-9]{4}$/);
  });

  it('builds the suffix from the random source', () => {
    const number = generateReportNumber(new Date('2026-03-07T12:00:00Z'), () => 0);
    expect(number).toBe('SI-20260307-AAAA');
  });

  it('produces different suffixes for different random values', () => {
    const a = generateReportNumber(new Date(), () => 0.1);
    const b = generateReportNumber(new Date(), () => 0.9);
    expect(a).not.toBe(b);
  });
});
