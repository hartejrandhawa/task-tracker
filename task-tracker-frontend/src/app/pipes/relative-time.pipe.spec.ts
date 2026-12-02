import { RelativeTimePipe } from './relative-time.pipe';

// Pipes are plain classes, so they can be tested without TestBed at all.
describe('RelativeTimePipe', () => {
  const pipe = new RelativeTimePipe();
  const now = new Date('2026-06-15T12:00:00Z');
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();

  it('handles empty values', () => {
    expect(pipe.transform(undefined, now)).toBe('');
  });

  it('formats recent times', () => {
    expect(pipe.transform(ago(10_000), now)).toBe('just now');
    expect(pipe.transform(ago(5 * 60_000), now)).toBe('5 minutes ago');
    expect(pipe.transform(ago(3 * 3_600_000), now)).toBe('3 hours ago');
    expect(pipe.transform(ago(86_400_000), now)).toBe('yesterday');
  });

  it('falls back to a date for old tasks', () => {
    expect(pipe.transform(ago(90 * 86_400_000), now)).toContain('2026');
  });
});
