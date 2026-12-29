# Facdi — Calm, Focused To-Do Lists

Facdi is a full-stack, multi-user to-do list web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL + Auth + Row Level Security)**.

---

## What Was Built

### Core Features
- **Authentication & Verification:**
  - Sign up with `First Name`, `Last Name`, `Username`, `Email`, and `Password` (hashed via Supabase Auth, minimum 8 characters) with email verification.
  - Sign in with **Email or Username + Password**, or **Continue with Google** (OAuth auto-verified; optional post-login username setup).
  - Persistent sessions across refreshes, dedicated **Session Expired** handling, and strict route/API protection for signed-out visitors.
  - Clear inline validation for empty fields, invalid email format, duplicate accounts/usernames, and wrong credentials.
- **Lists & Items:**
  - Create, rename, and delete lists (with an explicit confirmation modal that warns about removing contained tasks).
  - Live open-item counts per list and overall task progress tracking.
  - Add, inline-edit, toggle done/not done, and delete tasks. Completed tasks are visually struck through, muted, and grouped below open items.
- **Profile & Theme:**
  - Profile modal (desktop) and dedicated `/app/profile` page (mobile) to view verified email status, update `First Name` / `Last Name` / `Username`, switch between **Light** and **Dark** warm themes, and log out.
- **Security & Cross-Device Sync:**
  - Server-side PostgreSQL persistence via Supabase.
  - Strict Row Level Security (RLS) policies plus server-side ownership checks on every `/api/*` route and page to prevent IDOR access.
  - Zero secrets committed to version control.

---

## Stack & Hosting

- **Frontend / Server:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend / Database / Auth:** Supabase (PostgreSQL, Supabase Auth, Google OAuth, RLS)
- **Recommended Hosting:** Vercel (HTTPS by default)

---

## Running Locally

### 1. Prerequisites
- Node.js `>= 20` (tested on `v22.15.0`)
- A free [Supabase](https://supabase.com) project

### 2. Clone & Install
```bash
git clone <your-repo-url>
cd facdi
npm install
```

### 3. Configure Supabase Database & Auth
1. Open your Supabase project → **SQL Editor**, and run the entire contents of [`supabase/schema.sql`](./supabase/schema.sql).
2. In **Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:3000` (or your deployed HTTPS URL in production).
   - Add `http://localhost:3000/api/auth/callback` (and `https://your-domain.com/api/auth/callback`) to **Redirect URLs**.
3. *(Optional for Google Sign-In)* In **Authentication → Providers → Google**, enable Google and paste your Google Cloud OAuth Client ID and Client Secret.

### 4. Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase keys:
```bash
cp .env.example .env.local
```
Required variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(server-only; enables username login lookup & judge seeding)*
- `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally; your HTTPS URL in production)

### 5. Seed the Judge Test Account (Optional)
```bash
npm run seed:judge
```
This creates a pre-verified test user (`judge@facdi.app` / `FacdiJudge2026!` by default, customizable via `JUDGE_TEST_EMAIL` and `JUDGE_TEST_PASSWORD`) with sample lists and mixed open/done tasks.

### 6. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to Vercel
1. Push the repository to GitHub/GitLab (verify `.env.local` is not tracked).
2. Import the project in Vercel and add all environment variables from `.env.example` (setting `NEXT_PUBLIC_SITE_URL` to your `https://...vercel.app` URL).
3. Add `https://your-app.vercel.app/api/auth/callback` to Supabase **Redirect URLs**.
4. Run `npm run seed:judge` against the production Supabase project so the judge test account is ready.

---

## Known Issues / Notes
- **Username Login:** Signing in with a *username* (rather than email) requires `SUPABASE_SERVICE_ROLE_KEY` on the server to look up the associated email securely without exposing user emails publicly. Email login works with or without the service role key.
- **Google OAuth:** Requires configuring a Google Cloud OAuth client in the Supabase Dashboard.
