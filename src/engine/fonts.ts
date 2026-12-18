// Turns the font names browsers report into the names authors know.
//
// Stage 0 found that text pasted from iPhone apps can carry PostScript font
// names, such as "TimesNewRomanPS-ItalicMT", with the italic or bold hidden in
// the name instead of set as formatting.

export interface FontInfo {
  family: string;
  italic: boolean;
  bold: boolean;
}

// Names that splitting at capital letters would get wrong.
const KNOWN: Record<string, string> = {
  timesnewroman: 'Times New Roman',
  timesnewromanps: 'Times New Roman',
  arial: 'Arial',
  arialmt: 'Arial',
  helvetica: 'Helvetica',
  helveticaneue: 'Helvetica Neue',
  georgia: 'Georgia',
  garamond: 'Garamond',
  ebgaramond: 'EB Garamond',
  couriernew: 'Courier New',
  couriernewps: 'Courier New',
  courier: 'Courier',
  calibri: 'Calibri',
  cambria: 'Cambria',
  palatino: 'Palatino',
  palatinolinotype: 'Palatino Linotype',
  bookantiqua: 'Book Antiqua',
  baskerville: 'Baskerville',
  librebaskerville: 'Libre Baskerville',
  sfpro: 'SF Pro',
  sfprotext: 'SF Pro Text',
  sfui: 'SF UI',
  verdana: 'Verdana',
  trebuchetms: 'Trebuchet MS',
  comicsansms: 'Comic Sans MS',
  lora: 'Lora',
  merriweather: 'Merriweather',
  robotoslab: 'Roboto Slab',
  roboto: 'Roboto',
  opensans: 'Open Sans',
};

// Generic names browsers fall back to: they say nothing about the author's font.
const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', '-apple-system', 'ui-serif', 'ui-sans-serif', 'ui-monospace']);

const STYLE_WORDS = /^(?:(bold|semibold|demibold|heavy|black)?(italic|oblique)?|(regular|roman|book|medium|light|thin))(mt|ps)?$/i;

/** The first font in a CSS font-family list, without quotes. */
export function firstFamily(cssFamily: string): string {
  for (const part of cssFamily.split(',')) {
    const name = part.trim().replace(/^["']|["']$/g, '').trim();
    if (name) return name;
  }
  return '';
}

function splitWords(name: string): string {
  return name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .trim();
}

/**
 * Reads a font name. Normal names pass through unchanged; PostScript names are
 * turned back into a family plus italic and bold.
 */
export function normaliseFont(rawName: string): FontInfo {
  const name = rawName.trim();
  if (!name || GENERIC.has(name.toLowerCase())) return { family: '', italic: false, bold: false };

  // Names with spaces are already family names, such as "Times New Roman".
  if (/\s/.test(name)) return { family: name, italic: false, bold: false };

  let base = name;
  let style = '';
  const dash = name.indexOf('-');
  if (dash > 0) {
    base = name.slice(0, dash);
    style = name.slice(dash + 1);
  }
  const styleMatch = style ? STYLE_WORDS.exec(style) : null;
  if (style && !styleMatch) {
    // Something like "Noto-Serif": not a PostScript style suffix.
    return { family: name, italic: false, bold: false };
  }

  base = base.replace(/(?:PSMT|PS|MT)$/, '');
  const known = KNOWN[base.toLowerCase()];
  const family = known ?? splitWords(base);

  const italic = Boolean(styleMatch?.[2]);
  const bold = Boolean(styleMatch?.[1]);
  return { family, italic, bold };
}
