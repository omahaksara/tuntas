# TUNTAS Voice Studio

Voice Studio UI lives at `/tools/voiceover/`.

## Current behavior

- Browser preview uses the device's built-in Web Speech API. It is only a preview; browser speech synthesis does not provide a reliable downloadable audio file.
- WAV generation is routed through `POST /api/voiceover` to a separately hosted Laras TTS server.
- No paid provider or automatic paid fallback is used.
- Voice cloning is not exposed in this first version. Add it only with explicit consent from the voice owner.

## Connect a self-hosted Laras instance

1. Deploy Laras using its official instructions: https://github.com/Urdemonlord/laras-tts
2. Make its HTTP API reachable from the TUNTAS server over HTTPS.
3. Set the Vercel environment variable `LARAS_TTS_URL` to the exact Laras `/tts` endpoint.
4. Redeploy TUNTAS.
5. Test with a short Indonesian sentence before using long scripts.

The endpoint must accept JSON `{"text":"..." }` and return WAV/audio bytes. TUNTAS does not install or run the model inside Vercel. Do not point this variable at a paid provider unless the owner explicitly approves the cost.

## Limits

- Maximum 12,000 characters per request.
- Upstream timeout: 85 seconds.
- Maximum returned audio: 40 MB.
- The TUNTAS server does not store submitted text or generated audio.
- A public Laras endpoint needs its own rate limiting and abuse protection before public launch.
