// The app's live copy of the preferences. Every screen reads and changes this;
// changes are saved to the device straight away.

import { defaultPreferences, type Preferences } from '../engine/prefs';
import { openPreferenceStore, requestPersistentStorage, type PreferenceStore } from './storage';

interface PrefsState {
  ready: boolean;
  prefs: Preferences;
  storeKind: PreferenceStore['kind'];
  persisted: boolean | null;
  loadWarnings: string[];
  saveError: string;
}

export const prefsState: PrefsState = $state({
  ready: false,
  prefs: defaultPreferences(typeof navigator === 'undefined' ? 'en-GB' : navigator.language),
  storeKind: 'memory',
  persisted: null,
  loadWarnings: [],
  saveError: '',
});

let store: PreferenceStore | null = null;
let askedForPersistence = false;

export async function initPreferences(): Promise<void> {
  store = await openPreferenceStore();
  const { preferences, warnings } = await store.load();
  prefsState.prefs = preferences;
  prefsState.storeKind = store.kind;
  prefsState.loadWarnings = warnings;
  prefsState.ready = true;
  // Save whenever anything in the preferences changes.
  let first = true;
  $effect.root(() => {
    $effect(() => {
      JSON.stringify(prefsState.prefs);
      if (first) {
        first = false;
        return;
      }
      void savePreferences();
    });
  });
  try {
    prefsState.persisted = (await navigator.storage?.persisted?.()) ?? null;
  } catch {
    prefsState.persisted = null;
  }
}

/** Saves the current preferences. Call after any change. */
export async function savePreferences(): Promise<void> {
  if (!store) return;
  try {
    await store.save($state.snapshot(prefsState.prefs) as Preferences);
    prefsState.saveError = '';
  } catch {
    prefsState.saveError = 'Your settings couldn’t be saved on this device. Export them below to keep a copy.';
  }
  // Ask once, after the first real change, so no browser shows a prompt on arrival.
  if (!askedForPersistence) {
    askedForPersistence = true;
    prefsState.persisted = await requestPersistentStorage();
  }
}

/** Swaps in a whole new set of preferences (after an import or a reset). */
export function replacePreferences(preferences: Preferences): Promise<void> {
  prefsState.prefs = preferences;
  return savePreferences();
}
