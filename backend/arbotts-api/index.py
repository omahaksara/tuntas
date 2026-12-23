"""ArboTTS API for the Omah Aksara Voice Studio.

Uses a minimal vendored subset of upstream ArboTTS MIT-licensed source.
Only upstream Nina v3 and Omar v3 model tiers are exposed.
"""
from __future__ import annotations

import io
import os
import sys
import threading
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path

os.environ.setdefault("ARBOTTS_CACHE_DIR", "/tmp/arbotts-cache")
sys.path.insert(0, str(Path(__file__).resolve().parent / "vendor"))

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
import soundfile as sf
from arbotts import ArboTTS

app = FastAPI(title="Omah Aksara ArboTTS API", version="0.3.0")

origins = [
    item.strip()
    for item in os.getenv("ARBO_ALLOWED_ORIGINS", "https://omahaksara.github.io").split(",")
    if item.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

class SpeechRequest(BaseModel):
    input: str = Field(min_length=1, max_length=1800)
    voice: str = Field(default="omar", pattern="^(omar|nina)$")
    lang: str = Field(default="id", pattern="^(id|en)$")
    speed: float = Field(default=0.92, ge=0.75, le=1.25)

@lru_cache(maxsize=2)
def get_engine(tier: str):
    return ArboTTS(tier=tier)

_engine_lock = threading.Lock()
_usage_lock = threading.Lock()
_usage: dict[tuple[str, str], int] = {}
INSTANCE_DAILY_LIMIT = 10

def enforce_instance_limit(request: Request) -> None:
    # Vercel supplies x-forwarded-for. This is a best-effort per-instance
    # safeguard; serverless instances are ephemeral and do not share memory.
    forwarded = request.headers.get("x-forwarded-for", "")
    client_ip = forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")
    day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    key = (day, client_ip)
    with _usage_lock:
        used = _usage.get(key, 0)
        if used >= INSTANCE_DAILY_LIMIT:
            raise HTTPException(status_code=429, detail="Batas sementara 10 audio per hari pada instance ini tercapai.")
        _usage[key] = used + 1
        for old_key in [item for item in _usage if item[0] != day]:
            _usage.pop(old_key, None)

@app.get("/")
@app.get("/health")
def health():
    return {"status": "ok", "service": "omah-aksara-arbotts", "engine": "ArboTTS v3.1"}

@app.post("/v1/audio/speech")
def create_speech(req: SpeechRequest, request: Request):
    text = req.input.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Naskah masih kosong.")
    enforce_instance_limit(request)
    tier = "nina-v3" if req.voice == "nina" else "omar-v3"
    speaker = "arba" if req.voice == "nina" else "arbo"
    try:
        with _engine_lock:
            engine = get_engine(tier)
            audio, _latency = engine.synthesize(
                text=text,
                lang=req.lang,
                speaker=speaker,
                speed=req.speed,
            )
        buffer = io.BytesIO()
        sf.write(buffer, audio, engine.sampling_rate, format="WAV", subtype="PCM_16")
        buffer.seek(0)
        return Response(
            content=buffer.getvalue(),
            media_type="audio/wav",
            headers={
                "Content-Disposition": f'attachment; filename="omah-aksara-{tier}.wav"',
                "X-TTS-Engine": "ArboTTS-v3.1",
                "X-TTS-Voice": tier,
            },
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Mesin suara gagal memproses naskah: {type(exc).__name__}") from exc


@app.get("/_internal/self-test")
def self_test(voice: str = "omar"):
    """Temporary deployment verification route; remove after testing both model tiers."""
    import numpy as np
    if voice not in {"omar", "nina"}:
        raise HTTPException(status_code=400, detail="voice must be omar or nina")
    tier = "nina-v3" if voice == "nina" else "omar-v3"
    speaker = "arba" if voice == "nina" else "arbo"
    with _engine_lock:
        engine = get_engine(tier)
        audio, latency_ms = engine.synthesize(
            text="Halo, ini uji suara Omah Aksara. Semoga harimu menyenangkan.",
            lang="id",
            speaker=speaker,
            speed=0.92,
        )
    buffer = io.BytesIO()
    sf.write(buffer, audio, engine.sampling_rate, format="WAV", subtype="PCM_16")
    peak = float(np.max(np.abs(audio))) if len(audio) else 0.0
    return {
        "status": "ok",
        "engine": f"ArboTTS {tier}",
        "sample_rate": engine.sampling_rate,
        "samples": len(audio),
        "duration_seconds": round(len(audio) / engine.sampling_rate, 2),
        "latency_ms": round(latency_ms, 1),
        "peak": round(peak, 4),
        "wav_bytes": buffer.tell(),
    }
