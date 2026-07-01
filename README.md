# RK IPTV – Frontend (Vercel) + Backend (Render)

## Overview
- **Frontend**: Static HTML, CSS, JS hosted on Vercel.
- **Backend**: Node.js + Express API hosted on Render.
- API calls are proxied via Vercel rewrites so your frontend uses `/api/...` paths.

## Deployment Steps

### 1. Backend (Render)
1. Push this repository to GitHub.
2. On Render, create a **New Web Service** and connect your repo.
3. Set:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment Variables**: `NODE_ENV=production`, `SESSION_EXPIRY_MINUTES=10` (optional)
4. After deployment, copy your Render URL (e.g., `https://rk-iptv.onrender.com`).

### 2. Frontend (Vercel)
1. In `vercel.json`, replace `YOUR_RENDER_APP` with your actual Render service name.
2. Push the updated `vercel.json` to GitHub.
3. On Vercel, import the same repository.
4. **Framework Preset**: `Other`
5. **Build Command**: (leave empty – static files are in `/public`)
6. **Output Directory**: `public`
7. Deploy.

That’s it! Vercel will serve your static files and proxy all `/api/*` requests to your Render backend.

## Local Development
- Run `npm run dev` to start the backend on `localhost:3000`.
- The frontend (served from the `public` folder) will use `/api/...` – you can open `index.html` directly or serve it with a simple static server.

## Security
- Server-side price verification.
- Payment sessions expire in 10 minutes.
- Wallet addresses never exposed to the client.
- All API calls are rate‑limited and validated.
- Frontend JS is obfuscated in production.

## Storage & Logs
- Orders and sessions are stored in JSON files under `/storage`.
- Logs are written to `/logs` with daily rotation per level.