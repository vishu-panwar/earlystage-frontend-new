# earlystage-frontend-new

Production-ready React 19 + Vite 8 frontend for **EarlyStage.in**, configured for **Vercel SPA hosting** (`vercel.json` with SPA rewrites and HTTP security headers).

## Vercel Environment Variables
Add these in **Project Settings → Environment Variables** before deploying:

| Variable | Example / Notes |
| --- | --- |
| `VITE_API_URL` | `https://earlystage-backend-new.vercel.app/api` |
| `VITE_GOOGLE_CLIENT_ID` | Optional (only if using GIS button fallback) |

> After setting `VITE_API_URL`, trigger a **Redeploy** on Vercel so Vite bakes the production API URL into the bundle.

## Local Development
```bash
cp .env.example .env
npm install
npm run dev
```

## Build & Lint
```bash
npm run lint
npm run build
```
