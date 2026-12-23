# TUNTAS Voice Studio

Voice Studio UI lives at /tools/voiceover/.

## Current direction

The Voice Studio targets a hosted ArboTTS backend instead of sending users to Google AI Studio. The static TUNTAS GitHub Pages frontend calls a separate FastAPI service under backend/arbotts-api.

The UI includes:
- Voice Coach brief builder for unboxing, storytelling/reflection, honest review, ASMR, and affiliate recommendation.
- Indonesian speech generation through the ArboTTS v3 server endpoint.
- Omar v3.1 (male) and Nina v3.0 (female) selection.
- Speaking-speed control, WAV playback, and WAV download.
- A local per-browser soft cap of 10 generated files per calendar day.

## Engine and licensing policy

- The backend exposes only upstream ArboTTS Nina v3 and Omar v3 tiers. The upstream model card lists these model weights as Apache-2.0 and the source code as MIT.
- A minimal set of upstream MIT source modules is vendored in backend/arbotts-api/vendor/arbotts to avoid pulling in the optional PyTorch voice-cloning stack and other unnecessary large dependencies. The upstream MIT license is included alongside the vendor source.
- Legacy v2 model weights are not exposed.
- Voice cloning is disabled. Its model and dependency lineage needs a separate commercial-use review before it can be offered.
- The upstream API returns WAV. This integration does not claim MP3 export.

## Backend architecture

- Backend source: backend/arbotts-api/
- Runtime: Vercel Python / FastAPI, separate project root directory backend/arbotts-api.
- API endpoint: POST /v1/audio/speech
- Health endpoint: GET /health
- Production API: https://tuntas-arbotts-api.vercel.app
- Function region: Singapore (sin1).
- Model weights are downloaded lazily into /tmp/arbotts-cache. Serverless instances are ephemeral, so cold starts may download weights again.
- The API wrapper limits each input to 1,800 characters, speed to 0.75–1.25x, and exposes only Nina/Omar v3.
- The server applies a best-effort per-IP, per-instance daily guard. It is not a hard global quota: Vercel serverless instances do not share in-memory counters, and cold starts reset them. CORS is a browser policy, not authentication; the endpoint can be called outside a browser.

## Quota and cost boundaries

- The UI's 10-audio daily counter is stored in the user's browser. It is a per-device convenience limit, not a secure global quota; clearing browser storage or using another device can reset it.
- Vercel Hobby provides monthly platform allowances, not a dedicated daily TTS quota. A persistent shared usage database or rate-limit service is required before claiming a hard shared daily limit.
- No paid model API, paid fallback, or automatic upgrade is configured. If the free Vercel allowance is exhausted, generation may pause until the platform allowance resets.

## Security and privacy

- The API is intentionally keyless to keep the GitHub Pages user flow one-click. It has no strong authentication; do not publish this endpoint as an unrestricted public service beyond the intended low-volume personal use.
- Only the configured TUNTAS origin is allowed by default through CORS, but CORS does not prevent direct API clients.
- Do not send personal, confidential, or sensitive text to the service.
- Voice cloning is not enabled, and users must never clone or impersonate another person without explicit permission.

## Validation status

- Production Vercel deployment built successfully in Singapore.
- Production GET /health returned HTTP 200.
- Live inference succeeded for Omar v3.1 and Nina v3.0. Both returned non-empty 22,050 Hz WAV output; measured synthesis latency was approximately 1.4 seconds for the short test phrase on the warm instance.
- The temporary self-test route was removed after the two model checks.
- GitHub Actions CI build passed on the current feature branch.
- The actual static GitHub Pages browser playback/download flow still needs an end-to-end browser test after the PR is merged.
