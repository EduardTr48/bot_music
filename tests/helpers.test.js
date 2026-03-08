/**
 * Tests for src/utils/helpers.js
 * Covers: parseTime, formatTime, buildProgressBar
 */

// helpers.js uses a conditional require('discord.js') inside requireVoiceChannel
// so we only test the pure utility functions here.
const { parseTime, formatTime, buildProgressBar } = require('../src/utils/helpers');

// ─── parseTime ────────────────────────────────────────────────────────────────

describe('parseTime', () => {
  test('parses plain seconds', () => {
    expect(parseTime('90')).toBe(90);
    expect(parseTime('0')).toBe(0);
  });

  test('parses mm:ss format', () => {
    expect(parseTime('1:30')).toBe(90);
    expect(parseTime('0:45')).toBe(45);
    expect(parseTime('10:00')).toBe(600);
  });

  test('parses hh:mm:ss format', () => {
    expect(parseTime('1:00:00')).toBe(3600);
    expect(parseTime('1:01:01')).toBe(3661);
    expect(parseTime('0:01:30')).toBe(90);
  });

  test('returns null for non-numeric input', () => {
    expect(parseTime('abc')).toBeNull();
    expect(parseTime('1:xx')).toBeNull();
    expect(parseTime('')).toBeNull();
    expect(parseTime('   ')).toBeNull();
  });

  test('returns null for too many segments', () => {
    expect(parseTime('1:2:3:4')).toBeNull();
  });
});

// ─── formatTime ───────────────────────────────────────────────────────────────

describe('formatTime', () => {
  test('formats seconds under one minute', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(5)).toBe('0:05');
    expect(formatTime(59)).toBe('0:59');
  });

  test('formats seconds over one minute', () => {
    expect(formatTime(60)).toBe('1:00');
    expect(formatTime(90)).toBe('1:30');
    expect(formatTime(3600)).toBe('60:00');
  });

  test('pads single-digit seconds with a leading zero', () => {
    expect(formatTime(61)).toBe('1:01');
    expect(formatTime(125)).toBe('2:05');
  });

  test('truncates fractional seconds', () => {
    expect(formatTime(90.9)).toBe('1:30');
  });
});

// ─── buildProgressBar ─────────────────────────────────────────────────────────

describe('buildProgressBar', () => {
  test('returns a bar of the correct length when total is zero', () => {
    const result = buildProgressBar(0, 0);
    // Should be 20 ▬ characters wrapped in backtick brackets
    expect(result).toBe('`[' + '▬'.repeat(20) + ']`');
  });

  test('places the 🔘 indicator at the beginning when current is 0', () => {
    const result = buildProgressBar(0, 100, 10);
    // progress = round(0/100 * 10) = 0 → 0 filled, 10 empty
    expect(result).toBe('`[🔘' + '▬'.repeat(10) + ']`');
  });

  test('places the 🔘 indicator at the end when current equals total', () => {
    const result = buildProgressBar(100, 100, 10);
    // progress = round(100/100 * 10) = 10 → 10 filled, 0 empty
    expect(result).toBe('`[' + '▬'.repeat(10) + '🔘]`');
  });

  test('places the 🔘 indicator at the midpoint', () => {
    const result = buildProgressBar(50, 100, 10);
    // progress = round(50/100 * 10) = 5 → 5 filled, 5 empty
    expect(result).toBe('`[' + '▬'.repeat(5) + '🔘' + '▬'.repeat(5) + ']`');
  });

  test('uses default bar size of 20', () => {
    const result = buildProgressBar(0, 100);
    // 0 filled, 20 empty
    expect(result).toBe('`[🔘' + '▬'.repeat(20) + ']`');
  });

  test('never produces negative repetitions', () => {
    // current > total edge case: progress > size
    expect(() => buildProgressBar(200, 100, 10)).not.toThrow();
  });
});
