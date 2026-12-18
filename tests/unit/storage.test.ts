import { describe, expect, it } from 'vitest';
import { databaseName, openPreferenceStore, storageNamespace } from '../../src/lib/storage';

describe('storage', () => {
  it('gives each preview link its own storage', () => {
    expect(storageNamespace('/jupenut/')).toBe('');
    expect(storageNamespace('/jupenut/pr-preview/pr-12/')).toBe('-preview-12');
    expect(databaseName('/jupenut/pr-preview/pr-3/index.html')).toBe('manuscript-tool-preview-3');
  });

  it('saves and loads preferences, separately for the live app and a preview', async () => {
    const live = await openPreferenceStore('/jupenut/', 'en-GB');
    const preview = await openPreferenceStore('/jupenut/pr-preview/pr-7/', 'en-GB');
    expect(live.kind).toBe('indexeddb');

    const { preferences } = await live.load();
    preferences.dashStyle = 'en-spaced';
    await live.save(preferences);

    expect((await live.load()).preferences.dashStyle).toBe('en-spaced');
    expect((await preview.load()).preferences.dashStyle).toBe('em-closed');
  });
});
