# EarlyStage.in — Frontend (Hostinger Static / SPA)

React 19 + Vite 8 storefront and portals for **EarlyStage.in**.

## Build for Hostinger (`public_html`)
1. Confirm `.env` contains your production API URL (never commit `.env`):
   ```env
   VITE_API_URL=https://backend.earlystage.in/api
   VITE_GOOGLE_CLIENT_ID=<your-google-client-id>
   ```
2. Install dependencies and build:
   ```bash
   npm ci
   npm run build
   ```
3. Upload the **contents** of `dist/` (including `.htaccess`, which is copied automatically from `public/.htaccess`) into your domain's `public_html/` folder on Hostinger (File Manager or FTP/SFTP).

## What `public/.htaccess` handles
- Forces HTTPS on Hostinger
- Blocks direct access to dotfiles (`.env`, `.git`, etc.)
- Sets security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`)
- Caches hashed `/assets/*` bundles immutably while keeping `index.html` fresh
- SPA fallback rewrite so direct loads of `/login`, `/brand`, `/customer`, `/admin`, `/privacy`, `/terms` never 404
