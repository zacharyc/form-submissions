# Migration to Publishable/Secret Keys

The project has been updated to use Supabase's new authentication key format.

## What Changed

### Old Format (Deprecated)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Client-side key
- `SUPABASE_SERVICE_ROLE_KEY` - Server-side admin key

### New Format (Current)
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` - Client-side key (replaces anon key)
- `SUPABASE_SECRET_KEY` - Server-side admin key (replaces service role key)

## Files Updated

- `.env.example` - Updated with new key names
- `.env.local` - Updated with local Supabase keys
- `src/lib/supabase.ts` - Now exports both `supabase` (publishable) and `supabaseAdmin` (secret) clients
- `README.md` - Documentation updated
- `DEPLOYMENT.md` - Deployment guide updated
- `DEPLOYMENT_CHECKLIST.md` - Checklist updated

## Getting Keys

### Local Development
Run `npm run supabase:status` to see your local keys:
```
Publishable: sb_publishable_xxxxxxxxxxxxx
Secret: sb_secret_xxxxxxxxxxxxx
```

### Production
Go to your Supabase project → Settings → API:
- **Publishable key** - Safe to expose in client-side code
- **Secret key** - Keep server-side only, never expose to browser

## When to Use Which Key

### Publishable Key (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
- ✅ Client-side operations
- ✅ Protected by RLS policies
- ✅ Form submissions (with proper RLS rules)
- ✅ Safe to expose in browser

### Secret Key (`SUPABASE_SECRET_KEY`)
- ✅ Server-side API routes only
- ✅ Admin operations that bypass RLS
- ✅ Reading data not accessible to public
- ❌ Never expose to client-side code
- ❌ Never commit to version control

## Current Usage in Project

### Client (`supabase`)
Used in:
- API routes for form submissions (via RLS policies)
- Any future client-side Supabase features

### Admin Client (`supabaseAdmin`)
Available for:
- Reading submission data server-side
- Admin dashboard (if you add one)
- Cron jobs or background tasks

Currently, the form submissions use the publishable key with RLS policies, which is the recommended approach for security.

## Action Required

If you have an existing deployment:

1. **Update Vercel Environment Variables:**
   - Remove: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Add: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - Add: `SUPABASE_SECRET_KEY`

2. **Redeploy:**
   - Go to Vercel → Deployments
   - Redeploy latest deployment

3. **Local Development:**
   - Your `.env.local` has been updated automatically
   - Restart dev server: `npm run dev`

## Backwards Compatibility

The old `ANON_KEY` is no longer supported. If you see errors about missing `SUPABASE_ANON_KEY`, update your environment variables to use the new format.
