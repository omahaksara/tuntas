# TUNTAS Voice Studio

Voice Studio UI lives at `/tools/voiceover/`.

## Current implementation

- The TUNTAS page provides a **Voice Coach brief builder** for five creator modes: book unboxing, storytelling/reflection, honest review, ASMR, and affiliate recommendation.
- The brief is copied to the user's clipboard for use with an AI writing assistant. The builder itself is not an LLM and does not claim to rewrite scripts automatically.
- The official ArboTTS browser demo is embedded and can also be opened directly: https://arbo-team.github.io/arbotts-demo/
- Google AI Studio is linked as an optional expressive TTS comparison path. Availability and free quota depend on Google's current account and product policy.
- No paid API, paid fallback, billing connection, or server-side TTS key is configured.

## Voice Coach standard

- Speaker: adult Indonesian male, relaxed, warm, conversational, like a friend telling a story.
- Delivery: natural spoken Indonesian, varied sentence length, context-aware fillers, breathing and pauses; no forced filler words.
- Modes: unboxing (curious and spontaneous), storytelling (warm and reflective), review (clear and honest), ASMR (minimal narration), affiliate (informative and non-pushy).
- Truthfulness: never invent book facts, product claims, reading experience, or creator experiences. Clearly flag missing information.
- Outputs requested from the writing assistant: spoken script, separate delivery direction, and clean subtitles.

## Engine limitations

- ArboTTS is embedded from the upstream public browser demo. TUNTAS does not host its model weights or run an inference server.
- Upstream describes client-side WebAssembly inference and a small model download. Performance, privacy, voice quality, and offline behavior must be tested on target devices rather than assumed.
- The iframe is isolated: TUNTAS cannot inject text into it, control its synthesis, or receive generated audio through the current integration.
- Gemini TTS is an external manual option through Google AI Studio, not a connected API integration. Do not claim guaranteed free usage; verify the account's current quota before generating.
- No automatic paid fallback is allowed.

## Architecture and release notes

TUNTAS is deployed as a static GitHub Pages app. It cannot run Next.js API routes or host a persistent inference service in this deployment. The current Voice Coach therefore prepares prompts locally and links to external synthesis tools.

Do not copy or redistribute upstream model files until the model, voice, and dependency licenses have been verified separately. The upstream demo remains the source of inference in this release.

## Free built-in browser preview (added in Voice Studio improvement)

- A local preview panel uses the browser Web Speech API (`SpeechSynthesis`) to read the current text with an `id-ID` language hint and controls for speech rate and pitch.
- It uses voices already installed or exposed by the user's browser/operating system. Availability and naturalness vary by device; some browsers may not provide an Indonesian voice.
- This preview needs no API key and sends no text to a TUNTAS server. It is not neural voice cloning and does not create downloadable WAV/MP3 files.
- The ArboTTS embed and manual Google AI Studio links remain intact. TUNTAS still does not claim hosted AI inference or unlimited free cloud generation.
