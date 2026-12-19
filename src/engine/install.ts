// Which way of installing the app to offer, from the browser's description of
// itself. Kept apart from the screen so it can be tested.

import { isAppleMobile } from './paste/detect';

export type InstallKind =
  | 'ios'          // iPhone or iPad: Share, then Add to Home Screen
  | 'mac-safari'   // Safari on a Mac: File, then Add to Dock
  | 'android-menu' // Android browsers without an install button: the menu
  | 'prompt'       // Chrome or Edge: the browser offers an Install button
  | 'none';        // Firefox on a computer can't install web apps

export function installKind(userAgent: string, maxTouchPoints: number, canPrompt: boolean): InstallKind {
  if (isAppleMobile(userAgent, maxTouchPoints)) return 'ios';
  if (canPrompt) return 'prompt';
  if (/Android/.test(userAgent)) return 'android-menu';
  const safari = /Safari\//.test(userAgent) && !/Chrome\/|Chromium\/|Edg\/|OPR\//.test(userAgent);
  const version = Number(/Version\/(\d+)/.exec(userAgent)?.[1] ?? 0);
  if (/Macintosh/.test(userAgent) && safari && version >= 17) return 'mac-safari';
  return 'none';
}
