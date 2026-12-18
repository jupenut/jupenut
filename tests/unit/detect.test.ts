import { describe, expect, it } from 'vitest';
import { fixture } from './fixtures';
import { detectSource, isAppleMobile, reliabilityFor } from '../../src/engine/paste/detect';


describe('source detection', () => {
  it.each([
    ['google-docs-web.html', 'google-docs'],
    ['word-desktop.html', 'word'],
    ['apple-converted.html', 'apple-converted'],
    ['libreoffice.html', 'libreoffice'],
  ])('recognises %s', (file, source) => {
    expect(detectSource(fixture(file))).toBe(source);
  });

  it('treats an empty HTML flavour as plain text', () => {
    expect(detectSource('   ')).toBe('plain-text');
    expect(detectSource('<p>Hello</p>')).toBe('unknown');
  });
});

describe('what can be trusted', () => {
  const desktop = { appleMobile: false, sawPostScriptFonts: false };
  const phone = { appleMobile: true, sawPostScriptFonts: false };

  it('trusts Google Docs on a computer', () => {
    expect(reliabilityFor('google-docs', desktop)).toEqual({ fontSize: true, spaceBefore: true });
  });

  it('distrusts sizes and space before from Google Docs on an iPhone (Stage 0 finding)', () => {
    expect(reliabilityFor('google-docs', phone)).toEqual({ fontSize: false, spaceBefore: false });
  });

  it('distrusts converted iPhone rich text, and PostScript font names anywhere', () => {
    expect(reliabilityFor('apple-converted', desktop)).toEqual({ fontSize: false, spaceBefore: false });
    expect(reliabilityFor('unknown', { appleMobile: false, sawPostScriptFonts: true })).toEqual({ fontSize: false, spaceBefore: false });
  });

  it('distrusts every formatted paste on an iPhone, even when the app isn’t recognised', () => {
    expect(reliabilityFor('unknown', phone)).toEqual({ fontSize: false, spaceBefore: false });
    expect(reliabilityFor('word', phone)).toEqual({ fontSize: false, spaceBefore: false });
  });

  it('trusts Word and unknown apps on a computer', () => {
    expect(reliabilityFor('word', desktop)).toEqual({ fontSize: true, spaceBefore: true });
    expect(reliabilityFor('unknown', desktop)).toEqual({ fontSize: true, spaceBefore: true });
  });

  it('recognises iPhones and iPads, including iPads asking for desktop pages', () => {
    expect(isAppleMobile('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)', 5)).toBe(true);
    expect(isAppleMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
    expect(isAppleMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
    expect(isAppleMobile('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 0)).toBe(false);
  });
});
