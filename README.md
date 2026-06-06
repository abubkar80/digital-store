# Digital Product Store

React + Node/Express + Stripe + Resend — ships to Vercel + Render.

## Quick start

```bash
cd backend && npm install && cp .env.example .env
cd ../frontend && npm install && cp .env.example .env
# fill in your keys, then in two terminals:
cd backend && npm run dev
cd frontend && npm run dev
```

## Environment variables

### backend/.env
| Key | Where to get it |
|-----|----------------|
| `STRIPE_SECRET_KEY` | Stripe Dashboard → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | `stripe listen --forward-to localhost:4000/webhook` (prints it) |
| `RESEND_API_KEY` | resend.com → API Keys |
| `FRONTEND_URL` | `http://localhost:5173` locally |

### frontend/.env
| Key | Value |
|-----|-------|
| `VITE_API_URL` | `http://localhost:4000` locally |

## Add your products

Edit `backend/routes/checkout.js` → `PRODUCTS` object. Set real `downloadUrl` values
pointing to files hosted on Google Drive (direct link), R2, S3, or any CDN.

## Local Stripe webhook

```bash
npm install -g stripe
stripe listen --forward-to localhost:4000/webhook
```

## Deploy

1. Push `frontend/` to GitHub → import in **Vercel** (auto-detects Vite)
2. Push `backend/` to GitHub → import in **Render** → add env vars
3. In Stripe Dashboard → Webhooks → add `https://your-render-url/webhook`
4. Update `FRONTEND_URL` on Render and `VITE_API_URL` on Vercel with production URLs
