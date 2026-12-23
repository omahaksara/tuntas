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

Set the Vercel project root directory to backend/arbotts-api and use the Python runtime. Model files are downloaded lazily into /tmp/arbotts-cache. Serverless instances are ephemeral, so cold starts may download weights again.

The endpoint is keyless for a one-click static GitHub Pages frontend. It applies a best-effort per-IP daily guard in instance memory, but Vercel serverless instances do not share that memory. This is not a secure global daily quota or strong authentication. The TUNTAS frontend also enforces a local per-browser soft cap. Do not publish this as an unrestricted public service.

Vercel Hobby includes monthly platform allowances, not a dedicated daily TTS allowance. No paid model API, paid fallback, or automatic upgrade is configured.

## Validation boundary

Do not describe the service as operational until a Vercel deployment passes a health check and a real synthesis request, including model download, audio generation, and playback/download tests.
