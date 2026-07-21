# Production board

A shared video-project tracker. No login required for anyone — same idea as Gut Log's stack, minus the auth layer, since this one's meant to be fully public to anyone with the link.

## 1. Set up Supabase (5 min)

1. Go to supabase.com → New project (or reuse your existing one if you'd rather keep it separate — a new project is cleaner though, since this table doesn't need auth like Gut Log's does).
2. Once it's created, go to **SQL Editor > New query**, paste in everything from `supabase-setup.sql`, and run it. This creates the table, opens it up for public read/write (no login), turns on realtime so everyone's board updates live, and seeds your three current CNPF projects.
3. Go to **Project Settings > API**. You'll need two values from here in step 3: the **Project URL** and the **anon public** key.

## 2. Push this to GitHub

Same as you did with Gut Log — create a new repo and upload these files via the GitHub web UI (drag the whole `production-board-app` folder contents in, or use "Add file > Upload files").

## 3. Deploy on Vercel

1. Vercel → New Project → import the GitHub repo you just made.
2. Before deploying, add two environment variables (Vercel will prompt you, or add them under Project Settings > Environment Variables afterward):
   - `VITE_SUPABASE_URL` — the Project URL from Supabase
   - `VITE_SUPABASE_ANON_KEY` — the anon public key from Supabase
3. Deploy. Vercel auto-builds it (it's a standard Vite project, so the defaults work).
4. Same as Gut Log: if you ever change these environment variables later, you'll need to trigger a manual redeploy for them to take effect — regular code pushes redeploy automatically on their own.

## That's it

The URL Vercel gives you is the one to share — anyone who opens it can see and edit the board immediately, no account needed on their end at all. Since realtime is on, if two people have it open at once, changes show up for both without refreshing.

## Worth knowing

Because there's no login, there's also no way to tell who made a change or to lock anyone out — anyone with the link has full edit access. If that ever becomes a problem, the cleanest fix would be adding a lightweight shared password gate rather than full accounts, which I can help with later if needed.
