// Waits until the app has really saved its settings to the browser's storage,
// rather than guessing how long that takes (slow test machines take longer).

import { expect, type Page } from '@playwright/test';

/** Polls the saved preferences until `matches` is true for them. */
export async function settingsSaved(page: Page, matches: (prefs: Record<string, unknown>) => boolean): Promise<void> {
  await expect.poll(async () => {
    const saved = await page.evaluate(() => new Promise<unknown>((resolve) => {
      const request = indexedDB.open('manuscript-tool');
      request.onerror = () => resolve(null);
      request.onsuccess = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('preferences')) { db.close(); resolve(null); return; }
        const get = db.transaction('preferences').objectStore('preferences').get('current');
        get.onsuccess = () => { db.close(); resolve(get.result ?? null); };
        get.onerror = () => { db.close(); resolve(null); };
      };
    }));
    return saved !== null && matches(saved as Record<string, unknown>);
  }, { timeout: 10_000 }).toBe(true);
}
