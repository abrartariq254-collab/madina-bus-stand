# Madina Bus Stand website starter

This is a React + Vite starter for the English, blue-and-white Madina Bus Stand website.

## 1. Configure Supabase
1. Copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` to `https://adtwbebsnnotmpknjlkb.supabase.co`.
3. Set `VITE_SUPABASE_ANON_KEY` to the Supabase **publishable** key (or legacy anon public key). Never use a secret or service_role key in browser code.

## 2. Install and run
Requires Node.js 20+.
```bash
npm install
npm run dev
```

## Important database setup still required
The project currently has the database tables and a booking RPC, but the public client cannot read tables while RLS has no policies. Before using the website, review and run `supabase-policies.sql` in the Supabase SQL Editor.

The existing schema also needs actual dated `trips` rows before the search page can show departures. Schedules are templates; they do not automatically create dated trips yet. Fares are currently unset. The seat display is a simple grid, not the final verified physical 2+1/foldable-seat layout.

The booking RPC creates `pending` requests, not paid/confirmed tickets. Admin dashboard, secure role enforcement, counter booking, payment integration, and production deployment are not included yet. Do not advertise this as a live booking service until those are implemented and tested.
