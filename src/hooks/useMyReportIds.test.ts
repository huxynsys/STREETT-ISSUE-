import { addMyReportId, readMyReportIds } from './useMyReportIds';

describe('my report ids', () => {
  it('starts empty', () => {
    expect(readMyReportIds()).toEqual([]);
  });

  it('stores ids without duplicates', () => {
    addMyReportId('a');
    addMyReportId('b');
    addMyReportId('a');
    expect(readMyReportIds()).toEqual(['a', 'b']);
  });

  it('ignores corrupt storage', () => {
    localStorage.setItem('si.myReportIds', '{not json');
    expect(readMyReportIds()).toEqual([]);
  });
});
