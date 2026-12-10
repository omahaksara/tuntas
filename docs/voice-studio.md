# TUNTAS Voice Studio

Voice Studio is available at `/tuntas/tools/voiceover/`.

## Current user flow

- TUNTAS provides a mobile-first guide, editable example scripts for news and book narration, a copy-to-clipboard action, and an optional quick preview using the device's built-in Web Speech API.
- The quick preview uses installed browser/device voices only; it is not a neural voice model and does not export audio. The primary action opens the official ArboTTS browser studio in a new tab. An optional embedded view is available lower on the page.
- The user pastes their script into the upstream studio, selects a persona and speed, synthesizes speech, listens, and downloads WAV. For phones, synthesize one short paragraph at a time; the upstream demo does not expose a TUNTAS-managed chunking queue.
- The upstream browser demo uses the Paradee-8M ONNX model (about 9 MB) through ONNX Runtime Web / WebAssembly. The first visit requires downloading the model and runtime assets.
- TUNTAS does not host the model, execute inference, receive the text/audio, or store user scripts.

## Honest limitations

- The integrated workflow is a guided handoff to the upstream studio, not a native TUNTAS synthesis API. Cross-origin browser isolation means TUNTAS cannot insert text directly into the upstream textarea; the user copies and pastes it.
- Voice quality, synthesis speed, memory use, and compatibility depend on the upstream demo, phone, browser, and network. Upstream performance claims are not independently verified by TUNTAS.
- The browser demo is the compact Paradee-8M tier. It must not be described as identical to the larger Nina/Omar 22.05 kHz model tiers available in the parent ArboTTS project.
- TUNTAS is a static GitHub Pages app. It does not host a persistent Python inference service or API route.
- The first visit needs internet access to load the upstream app, runtime, and model. The upstream project says the model is cached in IndexedDB; offline behavior should be tested on the target device.
- The embedded view may be cramped on mobile; the primary full-tab studio link is the recommended path.

## Privacy and licensing

- Text and synthesis are handled by the upstream browser app. TUNTAS does not send them to its own backend.
- The upstream demo repository code declares MIT licensing. Model weights and third-party runtime assets have their own terms; TUNTAS does not redistribute them.
- Do not claim full voice identity cloning. Only use audio recordings that belong to the user or are used with the voice owner's explicit permission.
- No paid API key or paid fallback is configured.

## Upstream source

- Browser studio: https://arbo-team.github.io/arbotts-demo/
- Demo source: https://github.com/ARBO-TEAM/arbotts-demo
- Parent engine: https://github.com/ARBO-TEAM/arboTTS

## Acceptance checks before calling this production-ready

1. Open the Voice Studio route on Android Chrome.
2. Open the upstream studio in a new tab.
3. Paste a short Indonesian script and synthesize it.
4. Listen to the result and download WAV.
5. Repeat after a page reload to check model caching.
6. Verify that long text, low-memory phones, and browser restrictions show clear failure states rather than a fake success.
