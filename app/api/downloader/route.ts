import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const endpoint = process.env.COBALT_API_URL?.trim();
  if (!endpoint) {
    return NextResponse.json({
      message: "Mesin downloader belum dipasang. Pemilik TUNTAS perlu mengatur COBALT_API_URL ke alamat server Cobalt milik sendiri."
    }, { status: 503 });
  }

  let api: URL;
  try {
    api = new URL(endpoint);
    if (api.protocol !== "https:" || api.username || api.password) throw new Error("Invalid endpoint");
  } catch {
    return NextResponse.json({ message: "Konfigurasi mesin downloader tidak valid." }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Permintaan tidak valid." }, { status: 400 });
  }

  const source = typeof body.url === "string" ? body.url : "";
  try {
    const parsed = new URL(source);
    if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password) throw new Error("Invalid source");
  } catch {
    return NextResponse.json({ message: "Tautan harus berupa URL HTTPS publik yang valid." }, { status: 400 });
  }

  const payload = {
    url: source,
    downloadMode: body.downloadMode === "audio" ? "audio" : "auto",
    audioFormat: "mp3",
    audioBitrate: "192",
    videoQuality: ["720", "1080", "1440", "2160", "max"].includes(String(body.videoQuality)) ? String(body.videoQuality) : "720",
    youtubeVideoCodec: "h264",
    youtubeVideoContainer: "mp4",
    filenameStyle: "pretty",
    alwaysProxy: true
  };

  try {
    const upstream = await fetch(api.toString().replace(/\/$/, ""), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45000),
      cache: "no-store"
    });
    const text = await upstream.text();
    let data: unknown;
    try { data = JSON.parse(text); } catch { data = { status: "error", error: { code: "invalid_upstream_response" } }; }
    if (!upstream.ok) return NextResponse.json({ message: "Mesin downloader menolak permintaan. Coba lagi nanti.", detail: data }, { status: 502 });
    return NextResponse.json(data, { status: 200, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ message: "Mesin downloader tidak dapat dijangkau. Periksa alamat server dan coba lagi." }, { status: 502 });
  }
}
