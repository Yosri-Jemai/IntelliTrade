import os
import tempfile

_model = None

def get_model():
    global _model
    if _model is None:
        from faster_whisper import WhisperModel
        print("Loading Whisper small...")
        _model = WhisperModel("small", device="cpu", compute_type="int8")
        print("Whisper ready.")
    return _model

def transcribe_audio_file(audio_bytes: bytes, language: str = None) -> dict:
    model = get_model()

    # Use .webm extension because frontend sends WebM
    with tempfile.NamedTemporaryFile(suffix=".war", delete=False) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        segments, info = model.transcribe(
            tmp_path,
            language=language,
            beam_size=5,
            vad_filter=True,
            vad_parameters=dict(min_silence_duration_ms=500),
        )

        full_text = []
        segment_list = []
        for seg in segments:
            full_text.append(seg.text.strip())
            segment_list.append({
                "start": round(seg.start, 2),
                "end":   round(seg.end, 2),
                "text":  seg.text.strip(),
            })

        return {
            "text":     " ".join(full_text),
            "language": info.language,
            "segments": segment_list,
        }
    except Exception as e:
        # Re-raise with a clear message
        raise RuntimeError(f"Transcription failed: {str(e)}")
    finally:
        os.unlink(tmp_path)