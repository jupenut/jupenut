# Clipboard samples

HTML as each app puts it on the clipboard, replayed through the paste importer by the browser tests.

`google-docs-iphone.html` has the exact structure of a real sample captured on an iPhone from the Google Docs app (December 2026), with the author's text replaced by placeholder words. The other files are **hand-built to match each app's known clipboard format**. They are stand-ins until real samples captured with the clipboard probe (`/lab/probe/`) are added. When a real sample is added, keep the stand-in only if it covers something the real one doesn't.

| File | Imitates |
| --- | --- |
| `google-docs-iphone.html` | The Google Docs app on an iPhone, as Safari hands it over (real structure) |
| `google-docs-web.html` | Google Docs in a desktop browser |
| `word-desktop.html` | Microsoft Word for Windows or Mac |
| `apple-converted.html` | An iPhone app's rich text after the system converts it, with PostScript font names and scaled sizes |
| `libreoffice.html` | LibreOffice Writer |
