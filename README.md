# TUNTAS

**Kerjaan digital, beres.**

TUNTAS is an Indonesia-first, mobile-first productivity workspace that brings document tools, practical utilities, creator workflows, business tools, and automation into one place.

## Product direction

The current static release includes PDF operations, QR generation, image processing, a browser-based media studio, Audio Studio Pro with a 10-band equalizer and mixer, a business calculator, and a local-first personal workspace. Education workflows and a real AI provider integration remain future modules.

### MVP principles

- Ship working tools, not decorative buttons or empty feature cards.
- Keep file processing isolated from the web application.
- Prefer browser-side processing when practical; use background workers for heavier conversions and OCR.
- Make privacy, temporary-file cleanup, validation, and usage limits part of the foundation.
- Build as a modular monolith first; do not introduce microservices before there is a measured need.
- Keep TUNTAS completely independent from the Omah Aksara invitation application and its data, deployment, and backend.

## Planned stack

- Web: Next.js, TypeScript, Tailwind CSS
- Data and auth: Supabase (introduced only when needed)
- File storage: S3-compatible object storage with expiring access
- Heavy jobs: isolated document worker and queue
- Document engines: PDF.js, qpdf/Ghostscript, LibreOffice headless, Tesseract OCR as appropriate

The stack is a proposed foundation, not a claim that these services are already connected.

## Repository layout

```text
app/                      Next.js App Router application
  layout.tsx              Global layout and metadata
  page.tsx                Initial product landing page
  globals.css             Global styles and Tailwind layers
docs/                     Product and architecture decisions
README.md                 Product overview and setup
SECURITY.md               Security baseline and release requirements
```

The modular directories for document processing, utilities, creator, business, automation, and workers will be introduced as their first working features are implemented. This avoids creating empty folders that imply functionality that does not exist yet.

## Product backlog

See [docs/master-roadmap.md](docs/master-roadmap.md) for the complete roadmap covering Audio Lab, creator/affiliate tools, calendars and productivity, and business/finance workflows. See [docs/product-backlog.md](docs/product-backlog.md) for the earlier document and image backlog. Backlog items are plans, not active features.

## Local development

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

## Status

Current working modules: PDF merge/extract/rotate, QR generation, image resize/crop/format conversion, media conversion and trimming (browser codec support varies), audio playback with 10-band EQ, stereo mixer, compressor, spectrum analyzer, WebM/Opus output recording, business cost/profit estimates, a local-first task and notes workspace, and an embedded ArboTTS Paradee-8M browser TTS studio with local synthesis and WAV export. The TTS route embeds the ArboTTS Paradee-8M browser engine and exports WAV locally; see `docs/voice-studio.md` for the exact workflow and limitations. The workspace stores data only in the current browser and offers JSON backup/import. Cloud sync, accounts, OCR, full Office conversion, billing, and a real AI model/provider are not yet connected.

## Hosting and cost policy

TUNTAS uses GitHub Pages as its primary static host. Alternative hosts are considered only when a verified technical requirement cannot be met there. Paid APIs, paid hosting, pay-as-you-go billing, and automatic paid fallbacks require explicit approval. See [docs/hosting-policy.md](docs/hosting-policy.md).

## Privacy and security

See [SECURITY.md](SECURITY.md). Never commit user documents, credentials, API keys, production data, or private customer information.

## License

MIT. See [LICENSE](LICENSE).
