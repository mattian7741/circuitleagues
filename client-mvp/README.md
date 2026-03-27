# CircuitLeagues MVP

Separate frontend for the viral, low-barrier MVP. Same backend as the main client.

**Flow:** Snap score sheet → OCR extracts → Confirm → Submit → View your Read (stats, labels, areas to work on).

## Run

```bash
# From repo root - start server and MVP client
npm run dev:server   # Terminal 1: backend on :3000
npm run dev:mvp     # Terminal 2: MVP app on :5174
```

Then open http://localhost:5174

## Features

- **Snap:** Camera or file picker → Tesseract.js OCR → heuristic parse (5-2, W L W, etc.)
- **Confirm:** Pre-filled form; manual correction; submit to backend
- **Your Read:** Stats (win rate, closing, comeback, trend), labels, narrative, areas to work on
- **Auth:** Same OTP flow as main client

## Image capture

- Uses `input type="file" accept="image/*" capture="environment"` for camera on mobile
- Desktop: file picker or drag-drop (file input)
- OCR runs client-side via Tesseract.js; no server processing
- Fallback: "Enter manually" when OCR fails or user prefers
