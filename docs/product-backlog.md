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


## 6. Video & Audio Studio

### Video tools
- [ ] Compress MP4 video with selectable presets: small file, balanced, and higher quality.
- [ ] Resize video for WhatsApp, email, classroom platforms, and social media.
- [ ] Convert common formats such as MOV, WebM, and MP4 where codec support is available.
- [ ] Trim / cut video by start and end time.
- [ ] Extract audio from a video file supplied by the user.
- [ ] Mute video or replace its audio track.
- [ ] Create a lightweight GIF or short preview from a user-provided video.
- [ ] Batch process videos with clear file-size and duration limits.
- [ ] Show original vs output size, estimated processing time, and quality preset.

### Audio tools
- [ ] Convert user-provided audio between common formats (MP3, WAV, M4A, and OGG where supported).
- [ ] Compress audio with bitrate choices and explain the quality trade-off.
- [ ] Trim / cut audio.
- [ ] Extract audio from a user-provided video.
- [ ] Normalize volume for clearer, more consistent playback.

### YouTube and online media
- [ ] Explore a compliant workflow for saving or converting media only when the platform provides an authorized download/export route or the user has the necessary rights and permission.
- [ ] Do not build a feature that bypasses YouTube access controls, DRM, or platform restrictions, or markets arbitrary YouTube-to-MP3 ripping as a supported capability.
- [ ] Where direct conversion is not permitted, offer conversion of a video/audio file the user uploads and owns or is authorized to process.

**Technical note:** video compression is CPU-intensive and should use an isolated FFmpeg worker with strict duration, resolution, file-size, timeout, and concurrency limits. Do not run large video jobs inside a normal serverless page request. Browser-side processing may be offered for small files only after mobile memory and performance testing.

## 7. Additional positioning

The long-term product should feel like a practical "iLovePDF for everyday digital work": quick, mobile-friendly tools for documents, images, signatures, video, and audio. Keep the interface organized by task and audience rather than exposing a long unstructured directory of tools.


## 8. Karaoke & Online Audio Mixer

### Karaoke / Vocal tools
- [ ] MP3-to-karaoke: separate vocals from accompaniment from an audio file the user uploads and is authorized to process.
- [ ] Export instrumental and vocal-only tracks separately.
- [ ] Provide strength / separation presets and explain that results depend on the original mix; artifacts and leftover vocals are possible.
- [ ] Support common input/output formats and sensible duration / file-size limits.
- [ ] Add a simple lyric/timing workspace later, without promising automatic lyric accuracy.

### Online Audio Mixer
- [ ] Build a browser-based mixer for authorized audio sources and user-uploaded tracks.
- [ ] Allow multiple tracks, independent volume, mute/solo, pan, play/pause, seek, and synchronized playback.
- [ ] Add basic effects later: EQ, reverb, delay, compressor, and master volume, with mobile-friendly controls.
- [ ] Explore playback of YouTube content through the official YouTube embedded player / supported API, subject to YouTube player terms and technical restrictions.
- [ ] Treat YouTube as an embedded playback source only: do not extract its audio stream, bypass ads, download/rip tracks, or promise that arbitrary YouTube links can be mixed as raw audio.
- [ ] For true multi-track mixing and effects, prefer user-uploaded files or providers that explicitly authorize audio access. Embedded third-party players may restrict direct access to audio, synchronization, seeking, and effects.
- [ ] Clearly show source attribution and permissions; do not record/export copyrighted mixes unless the user has the necessary rights.

**Technical note:** vocal separation and advanced effects need significant processing. Start with an isolated server-side worker or a vetted browser/WASM model after mobile-device benchmarks. Keep uploads private, set strict limits, delete temporary files automatically, and never overwrite source tracks.


## 9. Creator & Affiliate Studio

Prioritize practical tools for affiliate creators, short-video sellers, educators, and people recording content on phones.

### Voice & Audio Cleanup
- [ ] Voice denoise: reduce steady background noise such as fan, hiss, and room noise.
- [ ] Voice isolation: emphasize speech while reducing surrounding sounds, with a strength control.
- [ ] Voice enhancement: EQ, clarity/presence, de-essing, and loudness normalization presets.
- [ ] Remove hum / hiss where feasible; avoid promising perfect restoration.
- [ ] Voice stabilizer: consistent perceived loudness across a recording using compression and normalization, with limiter protection.
- [ ] Remove long silences and trim pauses (user-controlled thresholds and preview).
- [ ] Export cleaned audio while preserving the original.

### Video Stabilizer & Creator Video Tools
- [ ] Video stabilization: reduce handheld camera shake with adjustable strength and crop trade-off preview.
- [ ] Voice/audio cleanup for video: denoise, normalize dialogue, and reduce clipping where possible.
- [ ] Auto subtitles / speech-to-text with editable transcript and export to SRT/VTT.
- [ ] Burn subtitles into video with font, position, size, and safe-area controls.
- [ ] Resize/crop for 9:16, 1:1, and 16:9 platforms.
- [ ] Compress and export presets for TikTok, Reels, Shorts, WhatsApp, and general sharing.
- [ ] Trim, join clips, mute, replace audio, and add a user-provided voice-over or music track.
- [ ] Thumbnail / cover-frame selection and simple watermark / logo overlay.
- [ ] Batch export with clear limits and original-vs-output comparison.

### Creator workflow
- [ ] A simple workflow: upload clip → stabilize → clean voice → subtitles → resize → compress → export.
- [ ] Provide one-tap presets for common creator workflows, but expose advanced controls when needed.
- [ ] Show estimated output size, resolution, frame rate, processing status, and quality trade-offs.
- [ ] Keep processing local in the browser when practical; use isolated workers for heavier video stabilization, denoise, and speech recognition.
- [ ] Never imply that loudness normalization repairs clipped/distorted audio or that stabilization can recover detail absent from the source.


## 10. Live Sound & Equalizer Studio

A dedicated audio utility category for sound-system operators, musicians, event crews, and home-audio enthusiasts.

### Equalizer & Processing
- [ ] Browser-based graphic equalizer with 10/15/31-band layouts where device performance allows.
- [ ] Parametric EQ: frequency, gain, and Q controls.
- [ ] Real-time spectrum analyzer and peak / RMS meters.
- [ ] Presets for speech, vocal, live band, DJ, outdoor sound, and general playback (clearly labeled as starting points, not universal tuning).
- [ ] High-pass / low-pass filters and basic crossover visualization.
- [ ] Compressor, limiter, gate, and expander with safe defaults.
- [ ] Feedback-helper tools: spectrum display and frequency notes; do not promise automatic feedback elimination.
- [ ] Left/right channel balance, mono check, polarity check, and stereo meter.
- [ ] Save and export user EQ preset settings for later recall; do not claim settings automatically calibrate a physical PA system.

### Measurement & Setup Helpers
- [ ] Microphone input level meter with clipping warning.
- [ ] Test-tone and sweep generator with explicit volume warning and user-controlled stop.
- [ ] Basic frequency / note reference and signal-chain explainer.
- [ ] Delay calculator for speaker alignment, with selectable units and clear assumptions.
- [ ] dB, frequency, and audio unit calculators.
- [ ] Future: guided room / PA measurement using a calibrated external microphone; phone microphones are not reliably calibrated.

### Engineering & safety
- [ ] Use Web Audio API for low-latency browser processing where supported; measure latency and device compatibility.
- [ ] Ask for explicit microphone permission; process locally by default and show a clear active-microphone indicator.
- [ ] Provide a master mute / stop control and conservative output defaults to reduce hearing and equipment risk.
- [ ] Never auto-play loud test tones; warn users to lower amplifier gain and speaker level before testing.
- [ ] Explain that browser EQ affects only audio routed through the page, not the whole phone, other apps, or a physical mixer.
- [ ] Clearly distinguish a software EQ / analyzer from calibrated acoustic measurement equipment.


## 11. Calendar, Savings & Personal Planner Studio

A practical planning hub for everyday life, school, work, creators, and household finances. Calendar tools should be usable on mobile, printable, and shareable as image/PDF where appropriate.

### Savings Calendar
- [ ] Create a savings goal by target amount and target date.
- [ ] Generate daily, weekly, or monthly saving schedules.
- [ ] Custom challenge templates (for example, fixed daily deposits or an increasing daily amount).
- [ ] Mark deposits as completed and record actual amounts.
- [ ] Show total saved, remaining amount, completion percentage, and projected finish date.
- [ ] Allow missed days to be adjusted without resetting progress.
- [ ] Export / print the savings calendar and share a progress card.
- [ ] Support multiple goals, such as emergency fund, school fees, holiday, device, or household purchase.
- [ ] Keep financial data private; local-first storage can be the MVP, with clear backup/export controls.

### Calendar Maker & Templates
- [ ] Monthly and yearly calendar maker with configurable start day, holidays, notes, and print sizes.
- [ ] Academic calendar for school terms, exams, holidays, and teacher planning.
- [ ] Content calendar for creators and affiliate posting schedules.
- [ ] Work / project calendar for deadlines, meetings, and recurring tasks.
- [ ] Habit tracker calendar with daily check-ins and streak summaries.
- [ ] Diet and meal-planning calendar with meal notes, water reminders, and personal targets.
- [ ] Exercise / workout calendar with rest days and activity logs.
- [ ] Budget and bill-payment calendar with due dates and reminders.
- [ ] Event countdown and preparation checklist calendar.
- [ ] Calendar export to PDF / image and shareable links; calendar sync only after privacy and provider integration are designed.

### Planner & Reminder Tools
- [ ] Daily, weekly, and monthly planner views.
- [ ] Recurring tasks and reminders.
- [ ] Simple checklist attached to a date.
- [ ] Templates for school, household, small business, and creator workflows.
- [ ] Optional reminders only after notification permissions and delivery reliability are implemented.

**Product boundary:** a calendar maker / savings tracker can work without an account in the first version. Cross-device sync, push notifications, and shared calendars require a deliberate account and data architecture; do not imply those capabilities exist until implemented.

## 12. TUNTAS Information Architecture — Product Hubs

Group tools by the job users are trying to finish, not by implementation technology. The following is the proposed navigation structure; it is not a claim that all tools are already implemented.

1. **Dokumen & PDF** — merge, split, compress, convert, OCR, office formats, signatures.
2. **Foto & Desain** — image conversion, compression, resizing, cleanup, enhancement, transparent signature assets.
3. **Video & Konten** — video compression, conversion, trimming, stabilization, subtitles, creator export presets.
4. **Audio & Musik** — audio conversion, denoise, vocal isolation, karaoke, mixer, EQ, live-sound utilities.
5. **Kalender & Produktivitas** — savings calendar, calendar maker, planners, habit, diet/meal and workout calendars, reminders.
6. **QR & Berbagi** — QR for links, WhatsApp, Wi-Fi and text; share links and practical utilities.
7. **Pendidikan & Administrasi** — teacher, school, student, exam, assessment and reporting helpers.
8. **Bisnis & Kreator** — affiliate workflows, product-content preparation, small-business documents and publishing helpers.

### Prioritization rule
- Start with small, high-frequency tools that can be delivered reliably and privately in the browser.
- Build heavier tools (video stabilization, vocal separation, OCR, AI enhancement) only with measured processing costs, quotas, and worker infrastructure.
- Validate demand and usability before adding account systems or complex integrations.
- Keep every feature status explicit: **active**, **in development**, **planned**, or **research**.


## 13. Business, Sales & Finance Studio

For teachers, office workers, home businesses, food sellers, small shops, event committees, and side hustles that need simple financial administration without a complicated accounting system.

### Product, Menu & Price List Builder
- [ ] Create a product or food/drink menu with name, category, description, photo, and selling price.
- [ ] Record ingredient / material costs and supporting costs per product.
- [ ] Calculate estimated cost of goods sold (COGS/HPP) per item.
- [ ] Calculate gross profit per item and gross margin percentage.
- [ ] Suggest a selling price based on target margin or markup, with the formula shown.
- [ ] Generate a clean printable menu, price list, catalog image, or shareable PDF.
- [ ] Support variants, add-ons, package deals, and price tiers.

### Sales & Revenue Records
- [ ] Daily sales entry by product, quantity, and selling price.
- [ ] Record sales channels (cash, bank transfer, QRIS, marketplace, or other).
- [ ] Calculate gross sales, discounts, refunds, and net sales.
- [ ] Daily, weekly, and monthly sales summaries.
- [ ] Best-selling products and sales trend summaries.
- [ ] Export sales records to CSV / XLSX / PDF.

### Cost, Profit & Break-even Calculator
- [ ] Estimate variable costs, fixed costs, and operating expenses.
- [ ] Calculate estimated gross profit, operating profit, and net profit with clear definitions.
- [ ] Calculate break-even point (BEP) by units and revenue.
- [ ] Simulate price, cost, and sales-volume changes.
- [ ] Compare optimistic, normal, and conservative sales scenarios.
- [ ] Clearly label estimates and assumptions; never present estimates as guaranteed income.

### Cashbook & Simple Finance
- [ ] Income and expense ledger with categories and notes.
- [ ] Cash balance and cash-flow summary by date range.
- [ ] Receivables / payables tracker and due dates.
- [ ] Simple budget plan versus actual spending.
- [ ] Separate personal and business transactions.
- [ ] Printable daily cash report and monthly recap.

### Stock & Purchasing (later phase)
- [ ] Basic stock quantities and stock movement.
- [ ] Ingredient / material usage estimates from recorded sales.
- [ ] Low-stock reminders and purchase list.
- [ ] Supplier list and purchase-cost history.
- [ ] Waste / spoilage recording for food businesses.

### Office, Teacher & Committee Administration
- [ ] Reusable budget plan / RAB builder for school activities, events, and office programs.
- [ ] Estimate income, funding sources, spending lines, and remaining balance.
- [ ] Record committee cash in/out and generate a transparent recap.
- [ ] Honorarium / activity payment recap with configurable components and printable receipts.
- [ ] Generate proposal budgets, simple invoices, receipts, and payment notes.
- [ ] Export reports in spreadsheet and print-ready PDF formats.

### Privacy & correctness requirements
- [ ] Make formulas visible and editable; distinguish revenue, cash received, gross profit, operating profit, and net profit.
- [ ] Warn users to include packaging, platform fees, transport, utilities, labor, waste, and other relevant costs when estimating HPP.
- [ ] Do not describe this as tax, payroll, or regulated accounting software without the necessary jurisdiction-specific review.
- [ ] Start with local-first storage and explicit export / backup; add accounts and cloud sync only after data protection is designed.
