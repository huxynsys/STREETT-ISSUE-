import { makeImage } from '../test/fixtures';
import { validateImageFile } from './files';
import { parsePoint, validateDraft, type ReportDraft } from './validateReport';

const valid: ReportDraft = {
  title: 'Pothole',
  description: 'Big one',
  category: 'pothole',
  latitude: '31.52',
  longitude: '74.35',
  file: makeImage(),
};

describe('validateImageFile', () => {
  it('accepts JPEG, PNG and WebP', () => {
    expect(validateImageFile(makeImage('a.jpg', 'image/jpeg'))).toBeNull();
    expect(validateImageFile(makeImage('a.png', 'image/png'))).toBeNull();
    expect(validateImageFile(makeImage('a.webp', 'image/webp'))).toBeNull();
  });

  it('rejects other types', () => {
    expect(validateImageFile(makeImage('a.gif', 'image/gif'))).toMatch(/JPEG, PNG or WebP/);
  });

  it('rejects files over 5 MB', () => {
    const big = makeImage();
    Object.defineProperty(big, 'size', { value: 5 * 1024 * 1024 + 1 });
    expect(validateImageFile(big)).toMatch(/5 MB/);
  });
});

describe('parsePoint', () => {
  it('parses valid coordinates', () => {
    expect(parsePoint('31.5', '74.3')).toEqual({ lat: 31.5, lng: 74.3 });
  });

  it('rejects empty, non-numeric and out-of-range values', () => {
    expect(parsePoint('', '74')).toBeNull();
    expect(parsePoint('abc', '74')).toBeNull();
    expect(parsePoint('91', '74')).toBeNull();
    expect(parsePoint('31', '181')).toBeNull();
  });
});

describe('validateDraft', () => {
  it('returns no errors for a complete draft', () => {
    expect(validateDraft(valid)).toEqual({});
  });

  it('flags every missing field', () => {
    const errors = validateDraft({ title: ' ', description: '', category: '', latitude: '', longitude: '', file: null });
    expect(Object.keys(errors).sort()).toEqual(['category', 'description', 'location', 'photo', 'title']);
  });

  it('flags an invalid photo', () => {
    const errors = validateDraft({ ...valid, file: makeImage('a.gif', 'image/gif') });
    expect(errors.photo).toMatch(/JPEG, PNG or WebP/);
  });
});
