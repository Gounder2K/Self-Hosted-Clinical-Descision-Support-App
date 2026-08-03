"""clinical-copilot backend: minimal /ask endpoint wrapping MedGemma.

Run:  python -m pip install fastapi uvicorn
      python -m uvicorn app:app --port 8000
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline
import torch

app = FastAPI(title="clinical-copilot")

# Allow the Vite dev server to call this API during development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model loads once at startup (takes ~30s), then every request is fast.
pipe = pipeline(
    "text-generation",
    model="google/medgemma-4b-it",
    torch_dtype=torch.bfloat16,
    device_map="auto",
)


class AskRequest(BaseModel):
    question: str


@app.post("/ask")
def ask(req: AskRequest):
    messages = [{"role": "user", "content": req.question}]
    output = pipe(messages, max_new_tokens=512)
    answer = output[0]["generated_text"][-1]["content"]
    return {"answer": answer}
