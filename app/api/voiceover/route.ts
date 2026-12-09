import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 90;

export async function POST(request: NextRequest) {
  const endpoint = process.env.LARAS_TTS_URL;
  if (!endpoint) {
    return NextResponse.json({
      error: "Mesin TTS belum dihubungkan. Admin perlu mengatur LARAS_TTS_URL ke endpoint Laras yang berjalan. Pratinjau perangkat tetap bisa digunakan."
    }, { status: 503 });
  }

  let parsed: URL;
  try {
    parsed = new URL(endpoint);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
      return NextResponse.json({ error: "Endpoint TTS harus menggunakan HTTPS." }, { status: 500 });
    }
  } catch {
    return NextResponse.json({ error: "Konfigurasi LARAS_TTS_URL tidak valid." }, { status: 500 });
  }

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }
  const text = typeof body === "object" && body !== null && "text" in body ? (body as { text?: unknown }).text : undefined;
  if (typeof text !== "string" || !text.trim()) {
    return NextResponse.json({ error: "Naskah wajib diisi." }, { status: 400 });
  }
  if (text.length > 12000) {
    return NextResponse.json({ error: "Naskah maksimal 12.000 karakter per proses." }, { status: 413 });
  }

  try {
    const upstream = await fetch(parsed, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "audio/wav" },
      body: JSON.stringify({ text: text.trim() }),
      signal: AbortSignal.timeout(85000),
      redirect: "error",
      cache: "no-store"
    });
    if (!upstream.ok) {
      return NextResponse.json({ error: "Mesin Laras gagal memproses naskah (HTTP " + upstream.status + ")." }, { status: 502 });
    }
    const contentType = upstream.headers.get("content-type") || "";
    if (!contentType.includes("audio/") && !contentType.includes("octet-stream")) {
      return NextResponse.json({ error: "Respons mesin TTS bukan file audio." }, { status: 502 });
    }
    const audio = await upstream.arrayBuffer();
    if (!audio.byteLength || audio.byteLength > 40 * 1024 * 1024) {
      return NextResponse.json({ error: "Ukuran audio kosong atau melebihi batas 40 MB." }, { status: 502 });
    }
    return new Response(audio, {
      status: 200,
      headers: {
        "Content-Type": contentType || "audio/wav",
        "Content-Disposition": 'attachment; filename="tuntas-voiceover.wav"',
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Proses TTS melewati batas waktu 85 detik."
      : "Tidak dapat menghubungi mesin TTS. Periksa server Laras dan koneksinya.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
