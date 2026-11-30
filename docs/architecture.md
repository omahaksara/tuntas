# Architecture — TUNTAS

## Current stage

The repository starts as a Next.js modular monolith. The current commit is a product shell only: no authentication, database, file upload, conversion engine, queue, billing, or AI provider is connected.

## Product boundaries

TUNTAS is an independent product. It must not import code from, share a database with, or depend on the deployment/backend of the Omah Aksara invitation application.

## Proposed modules

- **Document Studio:** PDF and Office document workflows; first product slice.
- **Utilities:** QR generation for URLs, WhatsApp numbers, and plain text; lightweight tools should run in the browser where possible.
- **Automation:** reusable sequences, batch operations, and predictable file naming.
- **Education Studio:** assessment and school administration workflows.
- **AI Workspace:** opt-in AI assistance with explicit usage and cost controls.

## Runtime shape

1. Next.js handles the interface and lightweight requests.
2. Browser-side processing is preferred for simple operations where it is reliable and private.
3. Heavy conversions and OCR run in a separate, sandboxed worker—not in a serverless request handler.
4. Object storage holds temporary inputs and outputs with private access and expiry.
5. A queue coordinates long-running jobs, retries, cancellation, and status updates.
6. A database and authentication layer are introduced only when account history or saved workflows are ready.

## Initial document workflow

Select file → validate → create job → process in isolated worker → verify output → deliver expiring download → delete temporary artifacts.

The exact engines must be selected and tested per format. PDF-to-DOCX fidelity varies with source structure; scanned documents require OCR and may need layout reconstruction. The product must communicate these limitations honestly.

## Engineering rules

- Keep domain logic out of page components.
- Give each module explicit input/output contracts.
- Do not expose unfinished controls as working features.
- Add automated tests for conversion correctness, malformed files, size limits, and cleanup before public launch.
- Measure processing cost and failure rates before adding paid quotas.
