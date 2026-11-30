# PDF Studio — current capabilities

## Available now

The `/tools/pdf` route provides three browser-side operations using pdf-lib:

- Merge multiple PDF files (up to 10 files, 50 MB per file).
- Extract selected pages using comma-separated page numbers and ranges, e.g. `1,3-5,8`.
- Rotate every page by 90°, 180°, or 270°.

The browser reads the selected files locally. These operations do not upload the source documents to a TUNTAS server.

## Known limitations

- Password-protected/encrypted PDFs are not supported.
- The current rotation operation rotates all pages, not selected pages.
- PDF files with complex forms, signatures, annotations, or unusual structures may not retain every feature.
- This is not an image-recompression engine; it does not claim to shrink scanned PDFs or embedded images significantly.
- Word-to-PDF, PDF-to-Word, and advanced compression are not implemented yet. They require separate conversion engines and quality/security testing.

## Next implementation steps

1. Add real PDF optimization with measured before/after sizes.
2. Add Word-to-PDF using a sandboxed LibreOffice worker.
3. Evaluate PDF-to-Word conversion fidelity and OCR for scanned pages.
4. Add tests using representative text PDFs, image PDFs, encrypted files, malformed files, and large files.
