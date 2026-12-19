// The newest What's new entry must match the app's version number, so an
// update can't go out without a note (or with the wrong number).

import { describe, expect, it } from 'vitest';
import pkg from '../../package.json';
import { RELEASES } from '../../src/changelog';

describe('What’s new', () => {
  it('starts with the current version', () => {
    expect(RELEASES[0]!.version).toBe(pkg.version);
  });

  it('lists each version once, newest first, each with at least one change', () => {
    const versions = RELEASES.map((r) => r.version);
    expect(new Set(versions).size).toBe(versions.length);
    const sorted = [...versions].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
    expect(versions).toEqual(sorted);
    for (const r of RELEASES) expect(r.changes.length).toBeGreaterThan(0);
  });
});
