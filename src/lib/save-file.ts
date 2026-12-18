// Saves a file the way each device expects: the share sheet on iPhone and iPad
// (Save to Files, Word, Google Drive), a normal download elsewhere. Stage 0
// found downloads from Home Screen apps unreliable on iPhone, so sharing comes
// first. Call it straight from a tap, with the file already prepared: Safari
// only allows sharing during the tap itself.

export type SaveOutcome = 'shared' | 'downloaded' | 'cancelled';

export async function saveFile(contents: BlobPart, name: string, type: string): Promise<SaveOutcome> {
  const file = new File([contents], name, { type });
  if (navigator.canShare && navigator.share) {
    let shareable = false;
    try {
      shareable = navigator.canShare({ files: [file] });
    } catch {
      shareable = false;
    }
    if (shareable) {
      try {
        await navigator.share({ files: [file] });
        return 'shared';
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
        // Otherwise fall back to a download below.
      }
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'downloaded';
}
