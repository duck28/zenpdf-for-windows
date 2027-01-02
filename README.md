<p align="center">
  <img src="src-tauri/app-icon.png" width="96" alt="ZenPDF for Windows">
</p>

<h1 align="center">ZenPDF for Windows</h1>

<p align="center">
  A calm, distraction-free PDF reader, annotator, and citation tool for Windows — built with Tauri, Rust, and React.
</p>

<p align="center">
  <a href="https://github.com/duck28/zenpdf-for-windows/releases/latest"><img src="https://img.shields.io/github/v/release/duck28/zenpdf-for-windows?style=flat-square" alt="Latest Release"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%2F11%20(x64)-0078D6?style=flat-square&logo=windows&logoColor=white" alt="Platform">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License"></a>
  <a href="https://zenpdf.rollando.dev"><img src="https://img.shields.io/badge/website-zenpdf.rollando.dev-0f766e?style=flat-square" alt="Website"></a>
  <a href="https://github.com/duck28/zenpdf-for-windows/wiki"><img src="https://img.shields.io/badge/docs-Wiki-6366f1?style=flat-square" alt="Wiki Docs"></a>
</p>

<p align="center">
  <a href="https://github.com/sponsors/duck28"><img src="https://img.shields.io/badge/Sponsor-GitHub-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="GitHub Sponsors"></a>
  <a href="https://buymeacoffee.com/rollando"><img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee"></a>
</p>

<p align="center"><img src="assets/demo.gif" alt="ZenPDF for Windows demo" width="840" /></p>

## What is ZenPDF for Windows?

ZenPDF for Windows is a focused, offline PDF reader and markup workspace built for deep reading, studying, and research. Open a folder of documents, read without distracting toolbars, mark up pages with ink-style tools, and capture formatted citations with automatic footnotes.

All annotations are saved directly inside the PDF file so other PDF viewers show them too, while staying completely editable when reopened in ZenPDF. Working across platforms? **[ZenPDF for Mac](https://github.com/duck28/zenpdf-for-mac)** shares the exact same annotation format so documents marked up on Windows open and edit seamlessly on macOS.

## Key Features

- **Calm Reading:** Zoom from 25% to 500% (`Ctrl++`/`Ctrl+-`/`Ctrl+0`), fit page or width, navigate with page thumbnails, and hide the sidebar (`Ctrl+B`) to leave only the page.
- **Ink-Style Highlighter:** Highlights blend into the page so text underneath stays sharp. Hold still at the end of a stroke to straighten it out.
- **Expressive Pens:** Ballpoint, fountain, marker, pencil, and dashed styles in any color and thickness.
- **Text, Shapes & Ruler:** Place notes anywhere on the page, draw rectangles, ellipses, lines, and arrows, and measure distances in `cm`, `mm`, or `in`.
- **Citations & Footnotes:** Mark a passage to automatically number it, capture its text, add your note as a footnote, and copy formatted citations in **APA**, **MLA**, **Chicago**, or **BibTeX**.
- **Editable Native Annotations:** Move, adjust, or erase any saved mark later with full undo/redo (`Ctrl+Z` / `Ctrl+Y`).
- **Clean Sharing & Export:** Export a flattened PDF with annotations merged into the pages, or save the current page as a PNG.
- **Folder Workspace & Markdown Editing:** Browse subfolders with file sizes and filtering, automatically reopen your last file and folder, and edit `.txt` and `.md` files in place with edit, split, and preview views.
- **Private & Offline:** No account, no cloud uploads, and no telemetry.

## Download & Install

Requires **Windows 10 or 11 (64-bit)** with the WebView2 runtime (already included on Windows 11; installed automatically on Windows 10 if needed).

Download an installer from the [latest release](https://github.com/duck28/zenpdf-for-windows/releases/latest):

- `ZenPDF_<version>_x64-setup.exe` — Per-user installer; no administrator rights required (**recommended**).
- `ZenPDF_<version>_x64_en-US.msi` — Windows Installer package for administrator or multi-PC installs.

> **Unsigned installer notice:** Installers are not code-signed. Your browser may warn that the file isn't commonly downloaded (in Edge: **⋯ › Keep › Show more › Keep anyway**), and Windows Defender SmartScreen may show **Windows protected your PC** — click **More info › Run anyway**.
>
> Every release file includes GitHub build provenance attestation — verify it with:
> `gh attestation verify ZenPDF_<version>_x64-setup.exe --repo duck28/zenpdf-for-windows`

## Documentation

Full technical documentation lives in the **[GitHub Wiki](https://github.com/duck28/zenpdf-for-windows/wiki)**:

- [Wiki Home](https://github.com/duck28/zenpdf-for-windows/wiki) — Overview and links
- [Architecture](https://github.com/duck28/zenpdf-for-windows/wiki/Architecture) — Tauri 2 + React 19 layout, PDF.js/pdf-lib pipeline, and cross-platform compatibility
- [Building from Source](https://github.com/duck28/zenpdf-for-windows/wiki/Building-from-Source) — Prerequisites, offline PDF.js asset bundling, and installer builds
- [Development and Testing](https://github.com/duck28/zenpdf-for-windows/wiki/Development-and-Testing) — Dev workflow, Rust tests, CI, and releasing

## Support

If ZenPDF makes reading and annotating calmer and faster, consider supporting its development:

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor-GitHub-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/duck28)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/rollando)

## License

Released under the [MIT License](LICENSE).
