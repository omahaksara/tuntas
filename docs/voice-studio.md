# TUNTAS Voice Studio

Voice Studio UI lives at `/tools/voiceover/`.

## Current behavior

- Browser preview uses the device's built-in Web Speech API. It is only a preview; browser speech synthesis does not provide a reliable downloadable audio file.
- WAV generation calls a Laras TTS endpoint directly from the user's browser.
- The endpoint is entered by the user in the Voice Studio form. TUNTAS does not store it.
- No paid provider or automatic paid fallback is used.
- Voice cloning is not exposed in this first version. Add it only with explicit consent from the voice owner.

## Connect a self-hosted Laras instance

1. Deploy Laras using its official instructions: https://github.com/Urdemonlord/laras-tts
2. Make its HTTP API reachable from the browser over HTTPS.
3. Configure the Laras server to allow CORS requests from the TUNTAS website origin.
4. Enter the exact Laras `/tts` endpoint in Voice Studio.
5. Test with a short Indonesian sentence before using long scripts.

The endpoint must accept JSON `{"text":"..." }` and return WAV/audio bytes. Since TUNTAS uses Next.js static export and GitHub Pages, the model is not installed or run inside TUNTAS hosting. A self-hosted Laras server still needs CPU resources and bandwidth; hosting may not be free. Do not use a paid host or API without explicit approval.

## Limits

- Maximum 12,000 characters per request.
- The TUNTAS UI does not store submitted text, endpoint, or generated audio.
- Browser-to-server requests require CORS support.
- A public Laras endpoint needs rate limiting and abuse protection before public launch.
