# TUNTAS Media Downloader

The UI is served at `/tuntas/tools/downloader/` because this project uses Next.js `basePath: /tuntas`.

## Connect a Cobalt API

This repository is a static export hosted on Vercel. It cannot run a Next.js API route or host the Cobalt processing engine itself.

The downloader page accepts the HTTPS base URL of a Cobalt API instance. The browser sends requests directly to that API. Configure the Cobalt instance with CORS to allow the exact TUNTAS site origin.

Official project and setup guide:
- https://github.com/imputnet/cobalt
- https://github.com/imputnet/cobalt/blob/main/docs/run-an-instance.md

Cobalt API requires a real server/runtime (Docker or Node.js). Vercel static hosting and Cloudflare Pages do not run this processing engine. Do not use random public API instances. A permanently available free container host is not guaranteed; check provider limits before deploying.

## Features

- MP3 audio extraction where supported by the source service.
- MP4 video output, H.264 preferred for mobile compatibility.
- Multi-media picker when the source returns multiple assets.
- Local image-to-JPG conversion runs in the browser without uploading the image.

No-watermark output is only available when the source service supplies it. Use only content you own, public-domain content, or content you are authorized to download. This tool does not bypass private access controls.
