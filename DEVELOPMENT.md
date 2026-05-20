# Development Guide

Quick reference for developing with this form builder locally.

## Prerequisites

```bash
# Install Supabase CLI globally
npm install -g supabase

# Ensure Docker Desktop is running
```

## First Time Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env.local

# 3. Start local Supabase (downloads Docker images ~2GB)
npm run supabase:start

# 4. Generate and apply database migrations
npm run db:migrate
npm run supabase:reset

# 5. Start Next.js dev server
npm run dev
```

Visit:
- **App:** http://localhost:3000
- **Supabase Studio:** http://localhost:54323
- **Example form:** http://localhost:3000/forms/waitlist

## Daily Workflow

```bash
# Start services
npm run supabase:start  # Start database
npm run dev             # Start Next.js

# When done
npm run supabase:stop
```

## Creating a New Form

1. **Create YAML file** in `/forms`:

```yaml
# forms/contact.yaml
id: contact
title: Contact Us
table: contact_submissions

fields:
  - name: email
    type: email
    label: Email
    required: true

  - name: message
    type: textarea
    label: Message
    required: true

success:
  message: "Thanks! We'll get back to you."
```

2. **Generate and apply migration:**

```bash
npm run db:migrate      # Creates migration file
npm run supabase:reset  # Applies to local database
```

3. **Test your form:**

Visit `http://localhost:3000/forms/contact`

4. **View submissions:**

Open Supabase Studio at `http://localhost:54323` → Table Editor → `contact_submissions`

## Useful Commands

```bash
# Supabase
npm run supabase:start   # Start local Supabase
npm run supabase:stop    # Stop Supabase
npm run supabase:status  # Check status
npm run supabase:reset   # Reset DB and apply migrations

# Database
npm run db:migrate       # Generate migration from forms
npm run generate-tables  # Output SQL (for manual use)

# Next.js
npm run dev              # Development server
npm run build            # Production build
npm run start            # Run production build
```

## Troubleshooting

### Port already in use

```bash
npm run supabase:stop
# Wait a few seconds
npm run supabase:start
```

### Database out of sync

```bash
npm run supabase:reset
```

This drops all data and reapplies all migrations from scratch.

### Fresh start

```bash
npm run supabase:stop
supabase db reset --linked-db=local
npm run supabase:start
npm run db:migrate
npm run supabase:reset
```

### Can't connect to Supabase

Check Docker Desktop is running:
```bash
docker ps
```

You should see several Supabase containers running.

## Project Structure

```
forms/              # YAML form definitions
supabase/
  migrations/       # SQL migrations (auto-generated)
  config.toml       # Supabase configuration
src/
  components/       # React components
  lib/              # Utilities and types
  pages/            # Next.js pages and API routes
  styles/           # CSS
scripts/            # Development scripts
```

## Testing Email Notifications Locally

Email notifications won't work in local development unless you:

1. Sign up for Resend (free tier)
2. Get API key
3. Add to `.env.local`:
   ```
   RESEND_API_KEY=re_your_key
   ```
4. Test with `onboarding@resend.dev` sender

Or just skip email testing locally and test in production.

## Deployment

See the main [README.md](./README.md#deployment) for production deployment instructions.

Key difference: Production uses hosted Supabase, not local Docker.
