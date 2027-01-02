# TUNTAS Media Downloader

The UI is served at `/tuntas/tools/downloader/` because this project uses Next.js `basePath: /tuntas`.

## Deploy the free Cobalt API

A Render Blueprint is included at `render.yaml`. It deploys the official Cobalt API container as a free web service in Singapore, with CORS restricted to the TUNTAS production domain.

1. Create/sign in to a free Render account.
2. In Render, choose **New → Blueprint** and connect `omahaksara/tuntas`.
3. Select the `main` branch (or the branch containing this file) and review the Blueprint.
4. Confirm creation of the `tuntas-cobalt-api` web service on the Free plan.
5. After deployment, open the service URL. It should be `https://tuntas-cobalt-api.onrender.com` unless Render reports a name conflict.
6. Copy the actual HTTPS service URL into the **Alamat mesin downloader** field on the TUNTAS page.

The official Cobalt container is `ghcr.io/imputnet/cobalt:11`. Its API requires `API_URL`; the Blueprint sets the Render port and restricts CORS to `https://tuntas-nu.vercel.app`.

## Important free-plan limitation

Render Free web services sleep after 15 minutes without incoming traffic and usually need about one minute to wake up. They can restart at any time and share a 750-hour monthly allowance per workspace. Therefore this is a free test/hobby deployment, **not guaranteed always-on production hosting**. The first download after sleep may be delayed. See https://render.com/docs/free.

If the service name is unavailable, update both `API_URL` in Render's environment variables and the URL entered in TUNTAS to match the actual service domain.

## Features

- MP3 audio extraction where supported by the source service.
- MP4 video output, H.264 preferred for mobile compatibility.
- Multi-media picker when the source returns multiple assets.
- Local image-to-JPG conversion runs in the browser without uploading the image.

No-watermark output is only available when the source service supplies it. Use only content you own, public-domain content, or content you are authorized to download. This tool does not bypass private access controls.
