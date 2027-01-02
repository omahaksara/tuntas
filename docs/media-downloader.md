# TUNTAS Media Downloader

The UI is served at `/tuntas/tools/downloader/` because this project uses Next.js `basePath: /tuntas`.

## Cobalt backend

TUNTAS is configured to call its own Cobalt API at:

`https://tuntas-cobalt-api.onrender.com/`

The repository contains a Render Blueprint and a thin Dockerfile wrapper for the official Cobalt container. The Blueprint deploys a free web service in Singapore and restricts browser CORS to `https://omahaksara.github.io`.

To provision the service, the repository owner must authorize Render once using the Render Blueprint flow. A GitHub commit cannot create a Render account resource without the owner's Render authorization. After the service is created, the TUNTAS UI needs no manual API URL configuration.

Official Cobalt documentation recommends self-hosting the API; it does not provide a public pre-hosted API for third-party projects. See https://github.com/imputnet/cobalt/blob/main/api/README.md and https://github.com/imputnet/cobalt/blob/main/docs/run-an-instance.md.

## Free-plan limitations

Render Free services spin down after 15 minutes without inbound traffic and may take about one minute to wake up. Render may restart them, and monthly instance-hours and bandwidth are limited. This is suitable for testing and hobby use, not guaranteed always-on production. See https://render.com/docs/free.

## Features and limitations

- MP3 audio extraction where supported by the source service.
- MP4 video output, H.264 preferred for mobile compatibility.
- Multi-media picker when the source returns multiple assets.
- Local image-to-JPG conversion runs in the browser without uploading the image.

No-watermark output is only available when the source service supplies it. Use only content you own, public-domain content, or content you are authorized to download. This tool does not bypass private access controls.
