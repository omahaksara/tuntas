# Omah Aksara — ArboTTS API

A small FastAPI wrapper around a minimal vendored inference subset of upstream [ARBO-TEAM/arboTTS](https://github.com/ARBO-TEAM/arboTTS), intended to run as a Vercel Python Function.

## Exposed endpoint

- GET / and GET /health: health check; does not load model weights.
- POST /v1/audio/speech: returns WAV audio.

Example JSON:

    {
      "input": "Halo, selamat datang di Omah Aksara.",
      "voice": "omar",
      "lang": "id",
      "speed": 0.92
    }

## Runtime and licensing

- Only upstream Nina v3 and Omar v3 model tiers are exposed.
- The upstream model card lists those two weight files under Apache-2.0. Upstream source code is MIT; its license is included as vendor/ARBO-TTS-LICENSE.txt.
- The small set of source modules needed for ONNX inference is vendored under vendor/arbotts/ to avoid importing the upstream optional voice-cloning stack and its very large PyTorch dependency.
- Legacy v2 model weights and voice cloning are intentionally not exposed.
- Runtime dependencies are limited to FastAPI, NumPy, SoundFile, ONNX Runtime, phonemizer, espeakng-loader, and SciPy.

## Deployment notes

Vercel project: tuntas-arbotts-api. Project root directory: backend/arbotts-api. Function region: sin1 (Singapore). Model files are downloaded lazily into /tmp/arbotts-cache. Serverless instances are ephemeral, so cold starts may download weights again.

The endpoint is keyless for a one-click static GitHub Pages frontend. It applies a best-effort per-IP daily guard in instance memory, but Vercel serverless instances do not share that memory. This is not a secure global daily quota or strong authentication. CORS is a browser policy, not authentication. Do not publish this as an unrestricted public service.

Vercel Hobby includes monthly platform allowances, not a dedicated daily TTS allowance. No paid model API, paid fallback, or automatic upgrade is configured.

## Validation

- Preview deployment built successfully in Singapore.
- GET /health returned HTTP 200.
- Live synthesis succeeded for both Omar v3.1 and Nina v3.0. Both generated non-empty WAV output at 22,050 Hz; short-phrase warm-instance synthesis latency was about 1.4 seconds.
- The temporary test route was removed after verification.
- The public POST endpoint and the static GitHub Pages browser playback/download flow still need end-to-end browser testing before merge to main.
