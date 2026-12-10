# Hosting and cost policy

TUNTAS follows a GitHub-first, free-first deployment policy.

## Hosting priority

1. GitHub Pages for static sites and browser-side tools.
2. Cloudflare Pages or another free static host only when GitHub Pages cannot meet a verified technical requirement.
3. Vercel or another application platform only when a required server-side capability cannot reasonably run on a static host and the free tier is suitable.

A hosting change must not be made just because another platform offers a preview URL. Production remains on the existing host unless a migration is tested and deliberately approved.

## Cost and quota safeguards

- Do not add paid APIs, paid inference, paid hosting, or pay-as-you-go services without explicit user approval.
- Do not configure automatic paid fallback.
- Treat every free tier as quota-limited unless its current terms prove otherwise. Never promise unlimited bandwidth, compute, storage, builds, or inference.
- Before adopting a provider, document its free-tier limits, commercial-use restrictions, and what happens when quota is exhausted.
- When a quota is exhausted, stop, queue, reduce workload, or switch to a verified free alternative. Never silently incur charges.
- Do not require a credit card or enable billing where it can be avoided.

## Architecture preference

- Prefer static export and browser-side processing for tools such as QR generation, image utilities, audio utilities, and local previews.
- Use a backend only for a demonstrated requirement such as secrets, shared data, authentication, or long-running inference.
- GitHub Pages does not run server processes, Python services, or private API endpoints. A browser-based neural TTS model can run there only if its model/runtime assets are suitable for client-side delivery.
- Keep user data and production integrations intact during hosting changes.

## Change control

Any move away from GitHub Pages must include:
1. The technical limitation that requires the move.
2. A comparison of viable free alternatives and their quotas.
3. A tested deployment and rollback path.
4. Confirmation that no paid service or automatic billing is introduced.

This policy is a cost-control rule, not a claim that any provider is unlimited or permanently free.
