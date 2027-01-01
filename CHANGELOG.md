# Changelog

## 0.19.0

### Changed

- **New name: Ross Tools** (it was "Rossmel's Tools"). Updated in the site header, page titles, the PWA, the structured data and the Android app name. The address, `tools.rossmel.com`, stays the same.

## 0.18.0

### New

- **Share files to the app.** On Android, Rossmel's Tools now appears in the Share sheet of other apps (Files, gallery, WhatsApp…) for PDFs, images, Word, Excel, PowerPoint, OpenDocument and ZIP. The file opens on the home page with its suggested tools, as if you had dropped it there.
- **New logo:** an open-end wrench in lime on black, for the site, the PWA and the Android launcher (which still had Capacitor's default icon).

## 0.17.1

### Fixed

- **Android app: navigation.** Links to tools and the language switch opened the home page, because the app's local server doesn't resolve folders; they now open the right page.
- Word to PDF no longer loads the human check inside the app.
- Sharing twice in a row no longer raises an error.

## 0.17.0

### New

- **Android app.** Rossmel's Tools as an app (`com.rossmel.tools`, Android 8+), with the whole site inside the APK so it works offline. Results are saved through Android's Share sheet, since the WebView can't download files.
- **Update notice in the app:** on opening it checks `tools.rossmel.com/version.json` and, if there is a newer version, shows a link to the APK. With F-Droid, updates arrive on their own.
- **Protect PDF and Unlock PDF**, with AES-256 via QPDF compiled to WebAssembly. Nothing is uploaded.
- **Compress PDF, PDF watermark, page numbers, rotate and delete pages** as their own tools.
- **UUID generator, password generator, JWT decoder and CSV ⇄ JSON.**
- **Flows:** chain several steps (convert, merge, extract, rotate…) and save them in your browser.
- **Word, Excel and PowerPoint to PDF in your browser** (LibreOffice compiled to WebAssembly); the server stays as a fallback for Safari.
- Installable as a web app (PWA), with pinned and recent tools on the home page.

### Not in the app

- Word, Excel and PowerPoint to PDF: it needs a cross-origin isolated page, which the Android WebView can't give. Use the site in Chrome.
