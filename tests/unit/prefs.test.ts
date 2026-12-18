import { describe, expect, it } from 'vitest';
import {
  CHECKS, defaultPreferences, exportPreferences, importPreferences, ImportError, validatePreferences,
} from '../../src/engine/prefs';

describe('preferences', () => {
  it('has the 21 planned checks plus wrong-way apostrophes, with unique ids', () => {
    expect(CHECKS).toHaveLength(22);
    expect(new Set(CHECKS.map((c) => c.id)).size).toBe(22);
  });

  it('defaults to single quotes for British English and double elsewhere', () => {
    expect(defaultPreferences('en-GB').dialogueStyle).toBe('single');
    expect(defaultPreferences('en-US').dialogueStyle).toBe('double');
  });

  it('uses the planned default mode for every check', () => {
    const prefs = defaultPreferences();
    expect(prefs.checks['straight-quotes']).toBe('auto');
    expect(prefs.checks['unmatched-pairs']).toBe('review');
    expect(prefs.checks['fonts']).toBe('review');
  });

  it('round-trips through export and import', () => {
    const prefs = defaultPreferences();
    prefs.dashStyle = 'en-spaced';
    prefs.checks['fonts'] = 'ignore';
    prefs.exceptions.push({ check: 'straight-apostrophes', text: '’em' });
    const { preferences, warnings } = importPreferences(exportPreferences(prefs));
    expect(preferences).toEqual(prefs);
    expect(warnings).toEqual([]);
  });

  it('rejects files that aren’t preferences', () => {
    expect(() => importPreferences('not json')).toThrow(ImportError);
    expect(() => importPreferences('{"kind":"something-else"}')).toThrow(ImportError);
  });

  it('repairs damaged values with a warning instead of failing', () => {
    const { preferences, warnings } = validatePreferences({
      version: 1,
      dashStyle: 'wavy',
      checks: { 'unmatched-pairs': 'auto', 'fonts': 'sometimes', 'no-such-check': 'auto' },
      exceptions: [{ check: 'nope', text: '?!' }, { text: '' }, 'junk', { check: 'any', text: '?!' }],
      sceneBreakMarker: '',
    });
    expect(preferences.dashStyle).toBe('em-closed');
    expect(preferences.checks['unmatched-pairs']).toBe('review');
    expect(preferences.checks['fonts']).toBe('review');
    expect(preferences.checks).not.toHaveProperty('no-such-check');
    expect(preferences.exceptions).toEqual([{ check: 'any', text: '?!' }]);
    expect(preferences.sceneBreakMarker).toBe('* * *');
    expect(warnings.length).toBeGreaterThanOrEqual(2);
  });

  it('warns about files from a newer version', () => {
    expect(validatePreferences({ version: 2 }).warnings[0]).toMatch(/newer version/);
  });
});
