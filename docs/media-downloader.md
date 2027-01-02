# TUNTAS Media Downloader

The UI is served at `/tuntas/tools/downloader/`. It uses a self-hosted Cobalt API so TUNTAS does not depend on a fragile public downloader endpoint.

## Required deployment setting

Set the Vercel project environment variable:

- `COBALT_API_URL`: HTTPS base URL of your own Cobalt API instance (the API root, not a download link).

Redeploy after adding the variable. The value is server-only and is never exposed to browser JavaScript.

## Backend

The official Cobalt project currently recommends running your own API instance; it does not provide a generally available hosted public API. Follow the official deployment guide and service compatibility list:

- https://github.com/imputnet/cobalt
- https://github.com/imputnet/cobalt/blob/main/docs/README.md

Do not point production traffic at random public instances. Use a service you control, apply rate limits, and monitor resource usage. A free host may sleep, impose bandwidth limits, or change its terms; no always-on free hosting guarantee is implied.

## Supported behavior

- MP3 audio extraction where supported by the source service.
- MP4 video output, with H.264 preferred for mobile compatibility.
- Photo/video pickers when the source post contains multiple assets.
- No-watermark output only when the upstream service makes that version available.

Use only content you own, public-domain content, or content you are authorized to download. The service cannot bypass private access controls or guarantee every URL.
