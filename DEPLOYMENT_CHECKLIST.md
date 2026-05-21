# Deployment Checklist

Quick checklist for deploying to production.

## ☐ Pre-Deployment

- [ ] Local development working
- [ ] Forms tested locally
- [ ] All required fields validated
- [ ] Email notifications tested (if using)

## ☐ Supabase Setup

- [ ] Create Supabase project at [supabase.com](https://supabase.com)
- [ ] Save database password
- [ ] Copy Project URL: `https://xxxxx.supabase.co`
- [ ] Copy Publishable key: `sb_publishable_...`
- [ ] Copy Secret key: `sb_secret_...`

## ☐ Database Migration

Choose one:

**Option A: CLI (Recommended)**
```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

**Option B: Manual**
```bash
npm run generate-tables
# Copy output → Supabase SQL Editor → Run
```

- [ ] Migration applied successfully
- [ ] Tables visible in Supabase Table Editor

## ☐ Git & GitHub

```bash
git init
git add .
git commit -m "Initial commit"
# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/form-submission.git
git branch -M main
git push -u origin main
```

- [ ] Repository created on GitHub
- [ ] Code pushed to main branch

## ☐ Vercel Deployment

- [ ] Sign in to [vercel.com](https://vercel.com)
- [ ] Import GitHub repository
- [ ] Add environment variables:
  - [ ] `NEXT_PUBLIC_SUPABASE_URL` = `https://xxxxx.supabase.co`
  - [ ] `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_...`
  - [ ] `SUPABASE_SECRET_KEY` = `sb_secret_...`
  - [ ] `RESEND_API_KEY` = `re_xxx` (optional)
- [ ] Click Deploy
- [ ] Deployment successful

## ☐ Email Setup (Optional)

- [ ] Sign up at [resend.com](https://resend.com)
- [ ] Verify domain (or use onboarding@resend.dev)
- [ ] Create API key
- [ ] Add `RESEND_API_KEY` to Vercel
- [ ] Update sender email in `src/pages/api/submit.ts`
- [ ] Redeploy

## ☐ Testing

- [ ] Visit `https://your-app.vercel.app/forms/waitlist`
- [ ] Submit test form
- [ ] Verify submission in Supabase Table Editor
- [ ] Check email notification received (if enabled)

## ☐ Optional

- [ ] Add custom domain in Vercel
- [ ] Configure DNS
- [ ] Set up monitoring/alerts
- [ ] Add to documentation

## 🎉 Done!

Your form is live at:
```
https://your-app.vercel.app/forms/{formId}
```

## Quick Reference

| What | URL |
|------|-----|
| Supabase Dashboard | https://app.supabase.com |
| Vercel Dashboard | https://vercel.com/dashboard |
| Resend Dashboard | https://resend.com/emails |
| Your App | https://your-app.vercel.app |

## Common Issues

**Build fails:** Check Vercel build logs for TypeScript/dependency errors

**Submissions fail:** Verify environment variables and migrations applied

**Emails not sending:** Check Resend API key and sender verification

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed troubleshooting.
