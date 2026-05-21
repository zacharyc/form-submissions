# Deployment Guide

Step-by-step guide to deploy your form builder to production.

## Prerequisites

- GitHub account
- Vercel account (free tier is fine)
- Supabase account (free tier is fine)

## Step 1: Create Production Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New Project**
3. Fill in:
   - **Name:** form-builder (or your choice)
   - **Database Password:** Generate a strong password (save it!)
   - **Region:** Choose closest to your users
4. Click **Create new project**
5. Wait ~2 minutes for initialization

## Step 2: Get Supabase Credentials

Once your project is ready:

1. Go to **Settings** (gear icon) → **API**
2. Copy these values (you'll need them later):
   ```
   Project URL: https://xxxxx.supabase.co
   Publishable key: sb_publishable_...
   Secret key: sb_secret_...
   ```

## Step 3: Deploy Database Schema

### Option A: Using Supabase CLI (Recommended)

```bash
# Link to your production project
supabase link --project-ref YOUR_PROJECT_REF

# Find your project ref in your Supabase project URL:
# https://app.supabase.com/project/YOUR_PROJECT_REF

# Push migrations to production
supabase db push
```

### Option B: Manual SQL Upload

```bash
# Generate SQL
npm run generate-tables
```

Copy the output and:
1. Go to your Supabase project
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**
4. Paste the SQL
5. Click **Run** (or press Cmd/Ctrl + Enter)

## Step 4: Push to GitHub

If you haven't already:

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Form builder"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/form-submission.git
git branch -M main
git push -u origin main
```

## Step 5: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New...** → **Project**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset:** Next.js (auto-detected)
   - **Root Directory:** `./` (leave default)
   - **Build Command:** `next build` (leave default)
   - **Output Directory:** `.next` (leave default)

5. **Environment Variables** - Click **Add** for each:

   ```
   NEXT_PUBLIC_SUPABASE_URL
   Value: https://xxxxx.supabase.co (from Step 2)

   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
   Value: sb_publishable_... (from Step 2)

   SUPABASE_SECRET_KEY
   Value: sb_secret_... (from Step 2)

   RESEND_API_KEY
   Value: re_xxx (optional, see Step 6)
   ```

6. Click **Deploy**

Wait 1-2 minutes for the build to complete.

## Step 6: Configure Email Notifications (Optional)

If you want email notifications:

1. Sign up at [resend.com](https://resend.com)
2. Verify your domain (or use `onboarding@resend.dev` for testing)
3. Create an API key
4. Add to Vercel:
   - Go to your project → **Settings** → **Environment Variables**
   - Add `RESEND_API_KEY` with your key
   - Redeploy the app

5. Update sender email in `src/pages/api/submit.ts`:
   ```typescript
   from: 'Form Submission <noreply@yourdomain.com>'
   ```
   Commit and push to trigger redeployment.

## Step 7: Test Your Deployment

1. Vercel will give you a URL like `https://form-submission-xxx.vercel.app`
2. Visit `https://your-domain.vercel.app/forms/waitlist`
3. Submit a test form
4. Check Supabase:
   - Go to **Table Editor**
   - Click `waitlist_submissions`
   - Verify your test data appears

## Step 8: Custom Domain (Optional)

In Vercel:
1. Go to **Settings** → **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions
4. Wait for DNS propagation (~5 minutes to 48 hours)

## Continuous Deployment

Once set up, every git push to `main` will automatically:
1. Build your Next.js app
2. Deploy to Vercel
3. Update your live site

## Adding New Forms

1. Create YAML file in `/forms`
2. Generate migration:
   ```bash
   npm run db:migrate
   ```
3. Push migration to production:
   ```bash
   # Using CLI
   supabase db push

   # Or manually via SQL Editor
   npm run generate-tables  # Copy output to Supabase SQL Editor
   ```
4. Commit and push:
   ```bash
   git add .
   git commit -m "Add new form"
   git push
   ```
5. Vercel auto-deploys the new form

Your form is now live at `https://your-domain.vercel.app/forms/{formId}`

## Troubleshooting

### Build fails on Vercel

Check build logs for errors. Common issues:
- Missing environment variables
- TypeScript errors
- Missing dependencies

### Form submission fails

Check Vercel function logs:
1. Go to **Deployments** → Click latest deployment
2. Click **Functions** tab
3. Look for `/api/submit` errors

Common issues:
- Wrong Supabase credentials
- Table doesn't exist (forgot to run migrations)
- RLS policies blocking inserts

### Database connection fails

Verify:
- Supabase project is active
- Environment variables are correct
- Using `NEXT_PUBLIC_` prefix for client-side variables

### Email notifications not working

Check:
- `RESEND_API_KEY` is set in Vercel
- Sender email is verified in Resend
- Check Vercel function logs for email errors

## Monitoring

### Supabase Dashboard
- **Table Editor:** View submissions
- **Database → Logs:** Query logs
- **Auth → Logs:** Authentication logs

### Vercel Dashboard
- **Analytics:** Page views, form submissions
- **Logs:** Runtime errors
- **Speed Insights:** Performance metrics

## Costs

With expected volume (10-1,000 submissions/week):

| Service | Free Tier | Upgrade Cost |
|---------|-----------|--------------|
| Vercel | 100GB bandwidth | $20/mo Pro |
| Supabase | 500MB DB, 2GB storage | $25/mo Pro |
| Resend | 3,000 emails/month | $20/mo |

**Total:** $0/month (stays free for most use cases)

## Rollback

If deployment breaks:

1. Go to Vercel → **Deployments**
2. Find last working deployment
3. Click **...** → **Promote to Production**

For database:
```bash
# Reset to specific migration
supabase db reset --db-url YOUR_PRODUCTION_URL
```

## Security Notes

- ✅ Supabase publishable key is safe to expose (protected by RLS)
- ✅ Never commit secret key or `.env.local` (already in `.gitignore`)
- ✅ RLS policies prevent data reads (only inserts allowed)
- ✅ Honeypot catches basic bots
- 🔒 Secret key should only be used server-side (API routes, not client code)
- 🔒 Consider adding rate limiting for high-traffic forms
- 🔒 Consider Cloudflare Turnstile for additional spam protection

---

Need help? Check the main [README.md](./README.md) or open an issue.
