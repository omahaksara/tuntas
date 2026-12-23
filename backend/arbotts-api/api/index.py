"""Minimal authenticated ArboTTS API for Vercel Python Functions.

Only the commercial-clean Nina v3 and Omar v3 model tiers are exposed.
Voice cloning and legacy non-commercial weights are intentionally disabled.
"""
from __future__ import annotations

import io
import os
import threading
from functools import lru_cache

os.environ.setdefault("ARBOTTS_CACHE_DIR", "/tmp/arbotts-cache")

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
import soundfile as sf

app = FastAPI(title="Omah Aksara ArboTTS API", version="0.1.0")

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
    allow_headers=["Authorization", "Content-Type"],
)

class SpeechRequest(BaseModel):
    input: str = Field(min_length=1, max_length=1800)
    voice: str = Field(default="omar", pattern="^(omar|nina)$")
    lang: str = Field(default="id", pattern="^(id|en)$")
    speed: float = Field(default=0.92, ge=0.75, le=1.25)

@lru_cache(maxsize=2)
def get_engine(tier: str):
    from arbotts import ArboTTS
    return ArboTTS(tier=tier)

_engine_lock = threading.Lock()

def authorize(authorization: str | None) -> None:
    expected = os.getenv("ARBO_API_KEY", "")
    if not expected:
        raise HTTPException(status_code=503, detail="API belum dikonfigurasi.")
    if not authorization or authorization != f"Bearer {expected}":
        raise HTTPException(status_code=401, detail="Kunci akses tidak valid.")

@app.get("/")
@app.get("/health")
def health():
    return {"status": "ok", "service": "omah-aksara-arbotts", "engine": "ArboTTS v3.1"}

@app.post("/v1/audio/speech")
def create_speech(
    req: SpeechRequest,
    authorization: str | None = Header(default=None),
):
    authorize(authorization)
    text = req.input.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Naskah masih kosong.")
    tier = "nina" if req.voice == "nina" else "omar"
    try:
        with _engine_lock:
            engine = get_engine(tier)
            audio, _latency = engine.synthesize(
                text=text,
                lang=req.lang,
                speaker="arbo",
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
