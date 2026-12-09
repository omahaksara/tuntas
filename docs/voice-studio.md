# TUNTAS Voice Studio

Voice Studio UI lives at `/tools/voiceover/` and uses the public ArboTTS browser studio.

## Primary engine

- Engine: ArboTTS Paradee-8M browser demo: https://arbo-team.github.io/arbotts-demo/
- TUNTAS embeds the official browser studio; it does not re-host model weights or run an inference server.
- The upstream demo describes its inference path as client-side WebAssembly with ONNX Runtime Web and an approximately 9 MB model download.
- The first visit needs an internet connection to download the app/model. The upstream demo says it caches the model in IndexedDB for later use.
- Generated audio and text are processed by the upstream browser app according to its own implementation. TUNTAS does not receive or store them through an API.
- No API key, paid provider, or paid fallback is configured.

## Important limitations and checks

- ArboTTS is a small upstream project. Treat its performance, privacy, voice quality, and offline claims as upstream claims until independently tested on target phones and browsers.
- Test on Android Chrome with short and long Indonesian scripts. The first model download is about 9 MB; actual memory/CPU use depends on the phone.
- The upstream demo describes a local acoustic voice adaptation feature. Do not advertise it as full identity-preserving voice cloning.
- Use only voice recordings owned by the user or used with the voice owner's explicit permission.
- The ArboTTS repositories publish MIT licensing for the code. Verify model/weight and dependency licenses separately before copying or redistributing model files. TUNTAS currently embeds the upstream public demo and does not redistribute those files.

## Architecture

TUNTAS is a Next.js static export deployed on GitHub Pages. The app cannot run Next.js API routes or host a persistent inference service in that deployment. Embedding the official browser studio avoids adding a paid server and keeps the existing Audio Studio untouched.

If the upstream demo becomes unavailable or changes its embedding policy, the fallback is to open the official studio directly. A future native integration should vendor the audited browser engine, G2P code, model weights, and licenses as a separately tested change.
