# AJ Decoration (AJ Events) — Website & Admin Portal

Modern, mobile-first website and protected **Admin Photo Management Dashboard** for **AJ Decoration (AJ Events)**, led by **Mohammed Afzal**.

- **Stack:** React 19 + Vite + TypeScript + Tailwind CSS v4 + Lucide Icons + Supabase (Auth, Postgres Database, Storage)
- **Public Site (`/`):** Sticky Navigation, Hero Banner, Services (Weddings, Birthdays, Baby Showers + Custom Setups), Dynamic Filterable Gallery with Full-Screen Lightbox, Customer Feedback & Rating Form, Contact & Booking Inquiry Form with Pre-filled WhatsApp Handoff, Footer, Floating WhatsApp Button.
- **Admin Portal (`/admin` & `/admin/login`):** Protected Supabase Auth login (with show/hide password and Forgot Password reset flow), Dashboard Overview, Drag-and-Drop & Mobile Gallery/Camera Multi-Photo Upload with automatic client-side compression (max 1600px, WebP/JPEG), Edit/Publish/Feature-on-Hero/Delete controls, Reviews Moderation, and Inquiries Inbox with one-tap WhatsApp & Call reply.

---

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`.

> **Preview Mode:** Before Supabase is configured, the public site renders smoothly with curated starter inspiration photos (including a generated evening garden birthday setup at `public/images/birthday-garden-evening.jpg`) and clearly badged **Sample Demo** reviews. Form submissions save to `localStorage` and still offer the instant pre-filled WhatsApp button. No admin credentials are hardcoded in the frontend.

---

## Connect Supabase (Database, Storage & Secure Admin Login)

### 1. Create a Supabase Project
1. Sign up or log in at [supabase.com](https://supabase.com) and create a new project.
2. Wait for provisioning to finish.

### 2. Run the Schema & RLS Script
1. Open **SQL Editor** in your Supabase Dashboard.
2. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and run it.
3. This creates:
   - Tables: `public.photos`, `public.reviews`, `public.inquiries`
   - Public storage bucket: `event-photos`
   - Row Level Security (RLS) policies:
     - **Public visitors:** Read published photos & approved reviews; submit pending reviews & new inquiries only.
     - **Authenticated admin:** Full CRUD on photos, storage objects, reviews, and inquiries.

### 3. Configure Environment Variables
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in your project credentials from **Supabase Dashboard → Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
   VITE_SERVICE_AREA=Villupuram & Surrounding Areas
   VITE_WORKING_HOURS=Open Daily, 9:00 AM – 9:00 PM
   ```
3. Restart `npm run dev` (or redeploy with these environment variables set).

### 4. Create the First Admin Account
1. In **Supabase Dashboard → Authentication → Users**, click **Add user → Create new user**.
2. Enter Mohammed Afzal's admin email and a strong password, and check **Auto Confirm User**.
3. **Important security step:** Under **Authentication → Providers → Email** (or Auth Settings), disable **"Allow new users to sign up"** so only the owner can hold an admin account.
4. Visit `/admin/login` on your site and sign in!

---

## Uploading & Managing Event Photos (Mobile-Friendly)

1. Go to `/admin` (or click the subtle **Admin Login** link in the footer).
2. Open the **Photos** tab.
3. Tap the upload zone to choose photos directly from your smartphone gallery/camera (multiple uploads supported) or drag & drop on desktop.
4. Photos are automatically resized to max `1600px` and compressed to WebP/JPEG right in the browser before uploading to Supabase Storage.
5. Add captions, choose category (`Wedding`, `Birthday`, `Baby Shower`, `Other`), optionally toggle **Feature on Hero**, and tap **Publish**.
6. Published photos appear automatically in the public gallery.

---

## Build for Production

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to Vercel, Netlify, or Cloudflare Pages, and make sure to:
- Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (and optional `VITE_SERVICE_AREA`, `VITE_WORKING_HOURS`) in your hosting provider's environment variables.
- Configure SPA fallback routing (`/* -> /index.html`) so direct visits to `/admin` and `/admin/login` load cleanly.
- Add your production domain to **Supabase → Authentication → URL Configuration → Site URL / Redirect URLs** so Forgot Password links redirect correctly.

---

## Customization Checklist
- **Service Area & Working Hours:** Edit `.env` (`VITE_SERVICE_AREA`, `VITE_WORKING_HOURS`) or `src/lib/config.ts`.
- **Replace Sample Reviews:** Approve verified client submissions inside **Admin → Reviews** (once real approved reviews exist in Supabase, they automatically replace the starter Sample Demo entries).
- **Replace Starter Photos:** Upload your first real event photo inside **Admin → Photos** (once live published photos exist in Supabase, they automatically replace the starter showcase photos).
