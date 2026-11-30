# TUNTAS — Product Ideas & Backlog

Dokumen ini menyimpan ide produk yang sudah disepakati untuk dipertimbangkan. Item di sini **belum berarti fitur sudah dibuat atau aktif**. Prioritas dapat berubah setelah validasi pengguna dan pengujian teknis.

## Product positioning

TUNTAS is a practical productivity studio for office workers, teachers, school administrators, students, creators, and small businesses in Indonesia.

Product promise: help people finish common digital tasks in fewer steps, especially document and image work that is currently repetitive or spread across multiple websites.

## 1. Document Studio

### PDF tools
- [x] Merge PDF — implemented in browser at `/tools/pdf`.
- [x] Extract selected pages — implemented in browser at `/tools/pdf`.
- [x] Rotate all pages — implemented in browser at `/tools/pdf`.
- [ ] Compress PDF with selectable output quality / target size and before-after size report.
- [ ] Word (DOCX) to PDF.
- [ ] PDF to Word (DOCX), with clear fidelity warnings for complex layouts.
- [ ] JPG/PNG images to PDF.
- [ ] PDF pages to JPG/PNG.
- [ ] Split PDF into separate files by page range or page count.
- [ ] Protect / unlock PDF where legally and technically appropriate.
- [ ] Add watermark, page numbers, and document metadata.
- [ ] OCR scanned PDF and make recognized text searchable.
- [ ] Batch process multiple documents and download results together.

### Office workflow
- [ ] Excel / XLSX to PDF.
- [ ] PowerPoint / PPTX to PDF.
- [ ] Basic document utilities: page numbering, orientation, margins, and print-ready output.
- [ ] Batch rename and organize generated files.

## 2. Image Studio

### Convert formats
- [ ] Convert JPG/JPEG to PNG.
- [ ] Convert PNG to JPG/JPEG.
- [ ] Convert JPG/PNG to WebP.
- [ ] Convert WebP to JPG/PNG.
- [ ] Consider AVIF input/output after browser and compatibility testing.
- [ ] Preserve transparency when the selected output format supports it; warn that JPG does not support transparency.

### Compress images
- [ ] Compress JPG, PNG, and WebP with a quality slider.
- [ ] Resize by pixels, percentage, or preset dimensions.
- [ ] Set target file size where feasible and show actual achieved size.
- [ ] Batch compress multiple images.
- [ ] Show original size, output size, and percentage saved.
- [ ] Offer a visual before/after comparison.

**Quality promise:** do not advertise every compression as "zero quality loss". Lossless compression preserves decoded image pixels but may save less space. Lossy compression can reduce file size more substantially and may introduce visible changes. The UI must distinguish these modes and let users preview the result before downloading.

### Photo enhancement
- [ ] Basic photo clarity: sharpening, denoise, contrast, brightness, and color correction.
- [ ] Upscale image with an optional AI-based enhancement path, subject to compute cost.
- [ ] Improve legibility of document photos / scans.
- [ ] Before-after preview and adjustable intensity.
- [ ] Keep original file unchanged and export as a separate result.

Avoid promising to recover detail that is absent from a blurry or low-resolution source. Enhancement can improve perceived clarity but cannot reliably reconstruct true original details.

## 3. Signature Studio

- [ ] Draw a signature with finger, stylus, or mouse.
- [ ] Upload a photo/scan of a handwritten signature.
- [ ] Crop and clean the signature.
- [ ] Remove paper/background and export a transparent PNG.
- [ ] Adjust ink color, stroke thickness, and canvas dimensions.
- [ ] Preview on light and dark backgrounds to catch white halos and artifacts.
- [ ] Optional transparent WebP export if browser support and workflow justify it.

**Important distinction:** a transparent signature image is a visual asset only. It is not, by itself, a cryptographic or legally certified electronic signature. Any later PDF signing workflow must explain identity verification, consent, audit trail, and applicable Indonesian legal requirements separately.

## 4. Practical utilities

- [ ] QR generator for URL, WhatsApp number, and plain text.
- [ ] Wi-Fi QR generator.
- [ ] WhatsApp click-to-chat link builder.
- [ ] Image dimensions and file metadata inspector.
- [ ] Common office calculators and document helpers.

## 5. User groups and common jobs

- Office and administrative staff: compress, convert, merge, split, sign, and prepare documents for email or portals.
- Teachers and school administrators: process exam files, student documents, scanned forms, and reports.
- Students: convert assignments, compress uploads, combine references, and create clean exports.
- Small businesses: prepare invoices, product images, signatures, and shareable documents.
- Creators: resize, convert, compress, and enhance images for publishing.

## Suggested delivery order

1. **Complete and validate the PDF basics:** test merge, extract, and rotate on real sample files; then add image-to-PDF and PDF-to-image.
2. **Image Studio basics:** format conversion, resize, compression with honest lossless/lossy modes, and before-after preview. Prefer local browser processing where practical.
3. **Signature Studio:** draw/upload, clean background, transparent PNG export.
4. **Server-backed document conversions:** DOCX/XLSX/PPTX to PDF using an isolated LibreOffice worker; OCR and PDF-to-DOCX after quality evaluation.
5. **Photo enhancement:** begin with non-AI adjustments; offer AI upscale/enhancement only after cost, privacy, and quality tests.

## Product and engineering rules

- Do not show planned features as active tools.
- Prefer local browser processing for small, supported operations to protect privacy and reduce infrastructure cost.
- Heavy conversion, OCR, and AI enhancement must run in isolated workers with quotas, timeouts, and temporary-file cleanup.
- Validate file signatures, MIME types, file sizes, dimensions, and decoded pixel counts; protect against malformed files and decompression bombs.
- Never overwrite the user's original file.
- Always show output format, output size, and meaningful quality limitations.
- Test on mobile devices as well as desktop browsers.
- Do not store uploaded documents or use them for model training without explicit, informed consent.
