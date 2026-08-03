# clinical-copilot UI setup

## 1. Backend (from the clinical-copilot folder, venv active)

```
python -m pip install fastapi uvicorn
python -m uvicorn app:app --port 8000
```

Wait for "Application startup complete" (model load takes ~30s).

## 2. Frontend (needs Node.js from nodejs.org, LTS version)

```
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
```

Then replace the generated `src/App.tsx` and `src/App.css` with the ones
provided, and delete `src/index.css` import from `main.tsx` if it clashes
(or empty the file).

```
npm run dev
```

Open http://localhost:5173 — the UI talks to the backend on port 8000.

## Structure after this step

```
clinical-copilot/
  app.py            <- FastAPI backend
  test_medgemma.py  <- original smoke test
  frontend/         <- Vite React TS app
    src/App.tsx
    src/App.css
```

## Next milestones

1. SSE streaming (tokens appear as they generate, not all at once)
2. RAG: pgvector + document ingestion
3. Source citations rendered in the RESPONSE cards
