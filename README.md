# Nuvio OS — AI Social-Commerce Operations Platform

An all-in-one, full-stack B2B SaaS platform built for **WhatsApp, Instagram, Facebook Messenger, and TikTok** sellers—combining an **Aurora Obsidian & Alabaster Silk** motion-first UI with a **6-in-1 Autonomous Commerce AI Engine ("Nuvio Neural Core")**.

## Key Features Built

1. **Nuvio Neural Core AI (6-in-1 Autonomous Agent)**
   - **Live-DB Autonomous Co-Pilot** (full-screen Command Center + `Alt+A` Floating AI Dock on every dashboard page) connected to real orders, stock, customers, expenses, and ROAS—with **1-Click Executable DB Actions** (Auto-Restock Low SKUs, Confirm Verified Low-Risk Orders, Save AI Templates, Launch AI Products).
   - **AI Chat-to-Order Extractor (`/dashboard/ai-parser`)**: Turns raw messy social DMs into structured orders with catalog SKU matching, quantity extraction, payment detection, and atomic stock deduction.
   - **Store Health & Profit Leak Auditor**: Circular health score gauge, detected money leaks with 1-click fixes, predictive restock forecast, and growth upside playbook.
   - **Viral Product Copy & Charm Pricing Studio**: Generates optimal pricing, net margin %, storefront description, IG/TikTok caption, WhatsApp pitch, and 3 video ad hooks—with 1-click add to live catalog.
   - **Smart DM Objection Closer**: Reads live catalog/shipping data and writes 3 tone-selectable closing replies.
   - **Multi-Channel Campaign Builder & Unit Economics Simulator**: Generates WhatsApp + IG Story + TikTok campaigns and calculates breakeven ROAS & 100/300/1,000-order net profit projections.
2. **Executive Command Dashboard (`/dashboard`)** — Animated KPI spotlight cards, Recharts Revenue vs. Net Profit trajectory, Channel Dominance bars, Low-Stock 1-click restock radar, and Live Pulse feed.
3. **Orders Fulfillment Pipeline (`/dashboard/orders`)** — Spring-animated Kanban board & Smart Table, slide-over order inspector, courier tracking, and atomic stock sync/restoration.
4. **Smart Inventory & SKU Catalog (`/dashboard/products`)** — Real-time margin badges, stock progress bars, and inline `+1 / -1 / +10` stock controls.
5. **Customer CRM & COD Risk Shield (`/dashboard/customers`)** — Automatic VIP tagging, 0–100 COD return risk scoring, and 1-click WhatsApp verification/promo outreach.
6. **True Net Profit, Expenses & ROAS Ledger (`/dashboard/analytics`)** — Ad spend & operating cost tracking, category chart, and CSV financial export.
7. **WhatsApp & DM Automation Studio (`/dashboard/automations`)** — Dynamic variable templates with live preview, copy, and direct WhatsApp launch.
8. **Branded Invoices & 4x6 Thermal Courier Labels (`/invoice/[orderCode]`)** — Print/PDF-ready layouts.
9. **Public Live Parcel Tracking Portal (`/track/[orderCode]`)** — Animated multi-step tracking timeline with built-in viral growth footer.
10. **Instant Self-Checkout Mini-Storefront (`/s/[slug]`)** — Live mobile-first bio-link boutique that creates real orders directly in the merchant pipeline.

## Quick Start

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open `http://localhost:3000` and click **Launch Instant Live Demo** (or sign in with `demo@nuvio.app` / `demo1234`), or register your own store!

## Optional Gemini 2.5 Flash Upgrade

All 6 AI modules work **100% out-of-the-box** using the built-in Live-DB Neural Engine. To enable live Gemini 2.5 Flash LLM generation alongside live database grounding:
- Add `GEMINI_API_KEY="your-key"` to `.env`, **or**
- Enter your key directly inside **Dashboard → Store & Billing → Nuvio Neural AI Engine**.

## Scaling to Production (PostgreSQL + Vercel)

1. Change `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma`.
2. Point `DATABASE_URL` to your Supabase or Neon PostgreSQL connection string.
3. Set a strong random `JWT_SECRET` in your hosting environment variables.
4. Run `npx prisma db push` and deploy to Vercel!
