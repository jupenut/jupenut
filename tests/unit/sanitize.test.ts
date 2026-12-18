import { describe, expect, it } from 'vitest';
import { fixture } from './fixtures';
import { cleanCss, cleanPastedHtml } from '../../src/engine/paste/sanitize';


describe('cleaning pasted HTML', () => {
  it('removes scripts, handlers, images, forms and frames but keeps styling', () => {
    const { page } = cleanPastedHtml(
      '<p style="text-indent:36pt" onclick="steal()">Hi <i>there</i><script>steal()</script>' +
        '<img src="https://tracker.example/pixel.gif"><iframe src="https://evil.example"></iframe>' +
        '<form action="https://evil.example"><input name="x"></form><a href="javascript:steal()">bad</a>' +
        '<a href="https://example.com/">good</a></p>',
    );
    expect(page).not.toMatch(/script|onclick|<img|<iframe|<form|<input|javascript:/i);
    expect(page).toContain('text-indent:36pt');
    expect(page).toContain('<i>there</i>');
    expect(page).toContain('href="https://example.com/"');
  });

  it('removes anything in CSS that could fetch a file', () => {
    expect(cleanCss('p{background:url(https://evil.example/x.png)}')).toBe('p{background:none}');
    expect(cleanCss('@import "https://evil.example/a.css"; p{}')).toBe(' p{}');
    expect(cleanCss('@font-face {font-family:X; src:url(https://e/f.woff)} p{}')).toBe(' p{}');
  });

  it('keeps Word’s paragraph styles from the page head, without remote fonts', () => {
    const { page } = cleanPastedHtml(fixture('word-desktop.html'));
    expect(page).toContain('p.MsoNormal');
    expect(page).not.toContain('evil.woff');
    expect(page).toContain('class="MsoNormal"');
  });

  it('seals the page with its own security policy', () => {
    const { page } = cleanPastedHtml('<p>Hello</p>');
    expect(page).toContain(`content="default-src 'none'; style-src 'unsafe-inline'"`);
  });

  it('says what didn’t come through', () => {
    expect(cleanPastedHtml(fixture('google-docs-web.html')).notes.map((n) => n.code)).toEqual(['images']);
    expect(cleanPastedHtml(fixture('word-desktop.html')).notes.map((n) => n.code)).toEqual(['footnotes']);
    expect(cleanPastedHtml(fixture('libreoffice.html')).notes.map((n) => n.code)).toEqual(['tables', 'lists']);
  });
});
