# Security Policy

Do not publish exploitable vulnerabilities, credentials, private documents, or personal data in public issues. Report security concerns privately to the repository owner.

## Baseline requirements

- Validate file extension, MIME type, and file signature; never trust browser-provided metadata alone.
- Enforce upload size, page-count, processing-time, and archive-expansion limits.
- Process untrusted documents in isolated workers with least privilege and no unnecessary network access.
- Store uploads outside the public web root and issue short-lived, scoped download links.
- Delete temporary source and output files according to a documented retention policy.
- Keep secrets in environment variables or a secret manager; never commit them.
- Apply per-user quotas and rate limits before enabling public file processing.
- Do not use user documents to train AI models without explicit, informed consent.
- Add authorization checks and tenant isolation before introducing accounts or persistent storage.

Document processing is not enabled in this initial scaffold. These are release requirements, not claims of existing protections in a running service.
