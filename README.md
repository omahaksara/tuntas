# TUNTAS

**Kerjaan digital, beres.**

TUNTAS is an Indonesia-first, mobile-first productivity workspace that brings document tools, practical utilities, education workflows, and automation into one place.

## Product direction

The first release focuses on reducing repetitive manual work. The initial product slice is Document Studio, followed by lightweight utilities such as QR generation. Education workflows and AI assistance are planned as later modules.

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

The modular directories for document processing, utilities, education, automation, and workers will be introduced as their first working features are implemented. This avoids creating empty folders that imply functionality that does not exist yet.

## Product backlog

See [docs/product-backlog.md](docs/product-backlog.md) for the saved roadmap of PDF, image compression/conversion, photo enhancement, transparent signature PNG, and office productivity tools. Backlog items are plans, not active features.

## Local development

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

## Status

This repository currently contains the initial product foundation. Document conversion, OCR, authentication, storage, billing, and AI providers are not yet implemented or connected.

## Privacy and security

See [SECURITY.md](SECURITY.md). Never commit user documents, credentials, API keys, production data, or private customer information.

## License

MIT. See [LICENSE](LICENSE).
