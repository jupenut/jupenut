// Saves a file the way each device expects: the share sheet on iPhone and
// iPad (Save to Files, Word, Google Drive), a normal download elsewhere.
// Call it straight from a tap: Safari only allows sharing during the tap itself,
// so the file's bytes must already be prepared.

export async function saveFile(bytes, name, type) {
  const file = new File([bytes], name, { type });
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
        if (error && error.name === 'AbortError') return 'cancelled';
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
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'downloaded';
}

export const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
