# Sellora — AI Social-Commerce Operating System

**Live Production App:** https://sellora-os.vercel.app  
**Live Mini-Storefront:** https://sellora-os.vercel.app/s/mahmudul-hasan-pulok  
**Live Parcel Tracker:** https://sellora-os.vercel.app/track/NV-1049

Built and owned by **Mahmudul Hasan Pulok**, **Sellora** is an all-in-one, full-stack B2B SaaS platform designed for **WhatsApp, Instagram, Facebook Messenger, and TikTok** sellers—combining an airy **Sky-Blue Light Mode & Royal Dark Mode** motion-first UI with a **6-in-1 Autonomous Commerce AI Engine ("Sellora Neural Core")**.

## Key Features

1. **Sellora Neural Core AI (6-in-1 Autonomous Agent)**
   - **Live-DB Autonomous Co-Pilot** (full-screen Command Center + `Alt+A` Floating AI Dock) connected directly to live orders, inventory, customers, expenses, and ROAS—with **1-Click Executable DB Actions** (Auto-Restock Low SKUs, Confirm Verified Low-Risk Orders, Save AI Templates, Launch AI Products).
   - **AI Chat-to-Order Extractor (`/dashboard/ai-parser`)**: Turns raw messy social DMs into structured orders with catalog SKU matching, quantity extraction, payment detection, and atomic stock deduction.
   - **Store Health & Profit Leak Auditor**: Circular health score gauge, detected money leaks with 1-click fixes, predictive restock forecast, and growth upside playbook.
   - **Viral Product Copy & Charm Pricing Studio**: Generates optimal pricing, net margin %, storefront description, IG/TikTok caption, WhatsApp pitch, and 3 video ad hooks—with 1-click add to live catalog.
   - **Smart DM Objection Closer**: Reads live catalog/shipping data and writes 3 tone-selectable closing replies.
   - **Multi-Channel Campaign Builder & Unit Economics Simulator**: Generates WhatsApp + IG Story + TikTok campaigns and calculates breakeven ROAS & 100/300/1,000-order net profit projections.
2. **Executive Command Dashboard (`/dashboard`)** — Multi-shade light-blue KPI spotlight cards, Recharts Revenue vs. Net Profit trajectory, Channel Dominance bars, Low-Stock 1-click restock radar, Live Commerce Ticker, and Live Pulse feed.
3. **Orders Fulfillment Pipeline (`/dashboard/orders`)** — Spring-animated Kanban board & Smart Table, slide-over order inspector, courier tracking, and atomic stock sync/restoration.
4. **Smart Inventory & SKU Catalog (`/dashboard/products`)** — Real-time margin badges, stock progress bars, studio imagery, and inline `+1 / -1 / +10` stock controls.
5. **Customer CRM & COD Risk Shield (`/dashboard/customers`)** — Automatic VIP tagging, 0–100 COD return risk scoring, and 1-click WhatsApp verification/promo outreach.
6. **True Net Profit, Expenses & ROAS Ledger (`/dashboard/analytics`)** — Ad spend & operating cost tracking, category chart, and CSV financial export.
7. **All 8 Payment Options Built-In** — Cash on Delivery (COD), bKash, Nagad, Rocket (DBBL), Upay, Visa/Mastercard, Bank/SSLCommerz, and Stripe/PayPal with TrxID/reference capture.
8. **25 GB Free Cloud Vault & Multi-User Workspace (`/dashboard/cloud`)** — Live database ping diagnostics, file uploads, Cloudinary/Supabase free connectors, 1-click JSON snapshot backup + Verify & Restore, and staff user accounts.
9. **WhatsApp & DM Automation Studio (`/dashboard/automations`)** — Dynamic variable templates with live preview, copy, and direct WhatsApp launch.
10. **Branded Invoices, 4x6 Thermal Slips, Live Tracking & Mini-Storefront** (`/invoice/[orderCode]`, `/track/[orderCode]`, `/s/mahmudul-hasan-pulok`) plus installable PWA support across mobile & desktop.

## Quick Start

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open `http://localhost:3000` and click **Launch Instant Live Demo** (Mahmudul Hasan Pulok workspace), or sign up to create a new store.

## Optional Gemini 2.5 Flash Upgrade

All 6 AI modules work **100% out-of-the-box** using the built-in Live-DB Neural Engine. To enable live Gemini 2.5 Flash generation alongside live database grounding:
- Add `GEMINI_API_KEY="your-key"` to `.env`, **or**
- Enter your key directly inside **Dashboard → Store & Billing → Sellora Neural AI Engine**.

## Scaling to Production (PostgreSQL + Vercel)

1. Change `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma`.
2. Point `DATABASE_URL` to your Supabase or Neon PostgreSQL connection string.
3. Set a strong random `JWT_SECRET` in your hosting environment variables.
4. Run `npx prisma db push` and deploy to Vercel!
