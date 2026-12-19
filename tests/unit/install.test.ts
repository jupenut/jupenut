import { describe, expect, it } from 'vitest';
import { installKind } from '../../src/engine/install';

const UA = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
  ipad: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
  macSafari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
  oldMacSafari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Safari/605.1.15',
  macChrome: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  windowsEdge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
  windowsFirefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0',
  androidChrome: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  androidFirefox: 'Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0',
};

describe('which install help to show', () => {
  it('iPhone and iPad use the Share menu', () => {
    expect(installKind(UA.iphone, 5, false)).toBe('ios');
    expect(installKind(UA.ipad, 5, false)).toBe('ios');
  });
  it('Chrome and Edge get an Install button when the browser offers one', () => {
    expect(installKind(UA.windowsEdge, 0, true)).toBe('prompt');
    expect(installKind(UA.macChrome, 0, true)).toBe('prompt');
    expect(installKind(UA.androidChrome, 5, true)).toBe('prompt');
  });
  it('Android browsers without one get menu steps', () => {
    expect(installKind(UA.androidFirefox, 5, false)).toBe('android-menu');
    expect(installKind(UA.androidChrome, 5, false)).toBe('android-menu');
  });
  it('Safari 17 and later on a Mac uses Add to Dock', () => {
    expect(installKind(UA.macSafari, 0, false)).toBe('mac-safari');
    expect(installKind(UA.oldMacSafari, 0, false)).toBe('none');
  });
  it('shows nothing where installing isn’t possible', () => {
    expect(installKind(UA.windowsFirefox, 0, false)).toBe('none');
    expect(installKind(UA.macChrome, 0, false)).toBe('none');
  });
});
