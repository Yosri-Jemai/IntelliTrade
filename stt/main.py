import os
import sys
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

sys.path.append(os.path.dirname(__file__))
from transcriber import transcribe_audio_file

app = FastAPI(title="Speech-to-Text Service")

# Enable CORS for your Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001"],  # adjust if your Next.js runs on a different port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/stt")
async def speech_to_text(audio: UploadFile = File(...), language: str = Form(None)):
    try:
        audio_bytes = await audio.read()
        result = transcribe_audio_file(audio_bytes, language=language)
        return JSONResponse({"text": result["text"], "language": result["language"]})
    except Exception as e:
        return JSONResponse({"error": str(e)}, status_code=500)

@app.get("/health")
async def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)