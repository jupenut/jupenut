// Copies formatted text to the clipboard. Safari only allows clipboard writes
// during the tap itself, so the HTML and plain text are prepared in advance
// and passed in ready to go.
//
// It never silently falls back to plain text: if formatted copying fails, the
// caller is told, and offers saving a file instead.

export type CopyOutcome = 'copied' | 'copied-by-selection' | 'failed';

export interface PreparedCopy {
  html: string;
  text: string;
}

export async function copyFormatted(prepared: PreparedCopy): Promise<CopyOutcome> {
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([prepared.html], { type: 'text/html' }),
          'text/plain': new Blob([prepared.text], { type: 'text/plain' }),
        }),
      ]);
      return 'copied';
    } catch {
      // Fall through to the older method.
    }
  }
  return copyBySelection(prepared) ? 'copied-by-selection' : 'failed';
}

/**
 * The older route: put the formatted text on the page, select it and use the
 * system copy command. The browser then copies both HTML and plain text.
 */
function copyBySelection(prepared: PreparedCopy): boolean {
  const holder = document.createElement('div');
  holder.className = 'copy-holder';
  holder.setAttribute('aria-hidden', 'true');
  holder.contentEditable = 'true';
  holder.style.color = '#000000';
  holder.style.background = '#ffffff';
  holder.innerHTML = prepared.html;
  document.body.append(holder);
  const selection = window.getSelection();
  let copied = false;
  try {
    const range = document.createRange();
    range.selectNodeContents(holder);
    selection?.removeAllRanges();
    selection?.addRange(range);
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    selection?.removeAllRanges();
    holder.remove();
  }
  return copied;
}
