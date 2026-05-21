# Form Builder

A YAML-based form builder with Supabase backend, inspired by Tally.so. Define forms in simple YAML files and get embeddable forms with automatic database storage and email notifications.

## Features

- **YAML Form Definitions** - Simple, readable form configurations
- **9 Field Types** - text, email, textarea, select, checkbox, radio, date, number, hidden
- **Supabase Storage** - Automatic submission storage with one table per form
- **Email Notifications** - Optional email alerts via Resend
- **Custom Styling** - CSS variables for easy theming
- **Honeypot Spam Protection** - Built-in bot detection
- **Embeddable** - Use via iframe or direct links
- **Zero Cost** - Runs entirely on free tiers (Vercel + Supabase + Resend)

## 📚 Documentation

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Complete production deployment guide
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Quick deployment checklist
- **[DEVELOPMENT.md](./DEVELOPMENT.md)** - Local development reference

## Quick Start

### 1. Prerequisites

- Node.js 18+
- Docker Desktop (for local database)
- [Supabase CLI](https://supabase.com/docs/guides/cli/getting-started) installed globally

Install Supabase CLI:
```bash
npm install -g supabase
```

### 2. Installation

```bash
# Install dependencies
npm install

# Copy environment file (already configured for local development)
cp .env.example .env.local
```

### 3. Start Local Supabase

Start the local Supabase instance with Docker:

```bash
npm run supabase:start
```

This will:
- Start PostgreSQL, PostgREST, GoTrue, and other Supabase services in Docker
- Initialize a local database at `http://localhost:54321`
- Open Supabase Studio at `http://localhost:54323`

**First time?** It will download Docker images (~2GB). This takes a few minutes.

### 4. Create Database Tables

The project includes an example `forms/waitlist.yaml`. Generate and apply migrations:

```bash
# Generate migration from YAML forms
npm run db:migrate

# Apply migration to local database
npm run supabase:reset
```

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000/forms/waitlist` to see your form!

### 6. View Submissions

Open Supabase Studio at `http://localhost:54323`:
- Navigate to "Table Editor"
- View the `waitlist_submissions` table
- See submissions in real-time as you test

### 7. Stop Supabase (when done)

```bash
npm run supabase:stop
```

## Creating New Forms

Create a YAML file in `/forms` (e.g., `forms/contact.yaml`):

```yaml
id: contact
title: Contact Us
table: contact_submissions

fields:
  - name: email
    type: email
    label: Email Address
    required: true

  - name: message
    type: textarea
    label: Message
    required: true

success:
  message: "Thanks! We'll get back to you soon."
```

Then regenerate migrations:

```bash
npm run db:migrate
npm run supabase:reset
```

Your form is now available at `http://localhost:3000/forms/contact`

## Form Definition Reference

### Basic Structure

```yaml
id: form-id              # Unique identifier
title: Form Title        # Display title
table: table_name        # Supabase table name
description: Optional    # Form description

fields:                  # Array of form fields
  - name: field_name
    type: text
    # ... field config

success:
  message: Success text
  redirect: null         # Or URL to redirect to

# Optional
styles:
  primaryColor: "#4F46E5"
  fontFamily: "Inter, sans-serif"
  borderRadius: "8px"

# Optional
notifications:
  enabled: true
  to: admin@example.com
  subject: "New submission"
  template: |
    Custom email template
    Use {{fieldName}} for values
```

### Field Types

#### Text
```yaml
- name: username
  type: text
  label: Username
  required: true
  minLength: 3
  maxLength: 20
  pattern: "^[a-zA-Z0-9]+$"
  placeholder: Enter username
```

#### Email
```yaml
- name: email
  type: email
  label: Email Address
  required: true
  placeholder: you@example.com
```

#### Textarea
```yaml
- name: comments
  type: textarea
  label: Comments
  maxLength: 500
  rows: 4
```

#### Select (Dropdown)
```yaml
- name: country
  type: select
  label: Country
  required: true
  options:
    - value: us
      label: United States
    - value: uk
      label: United Kingdom
```

#### Checkbox (Multiple Choice)
```yaml
- name: interests
  type: checkbox
  label: Interests
  options:
    - value: coding
      label: Coding
    - value: design
      label: Design
  minSelected: 1
  maxSelected: 3
```

#### Radio (Single Choice)
```yaml
- name: plan
  type: radio
  label: Select Plan
  required: true
  options:
    - value: free
      label: Free
    - value: pro
      label: Pro ($10/mo)
```

#### Date
```yaml
- name: start_date
  type: date
  label: Start Date
  min: today           # Or specific date: "2024-01-01"
  max: "2024-12-31"
```

#### Number
```yaml
- name: age
  type: number
  label: Age
  min: 18
  max: 100
  step: 1
```

#### Hidden
```yaml
- name: source
  type: hidden
  value: newsletter
```

## Email Notifications

Enable email notifications in your form config:

```yaml
notifications:
  enabled: true
  to: admin@example.com
  subject: "New {{formId}} submission"
  template: |
    New submission:

    Email: {{email}}
    Name: {{name}}

    View all: https://app.supabase.com
```

**Important:** Update the `from` address in `src/pages/api/submit.ts` to use your verified domain:

```typescript
from: 'Form Submission <noreply@yourdomain.com>'
```

## Embedding Forms

### Direct Link
```html
<a href="https://yoursite.com/forms/waitlist">Join Waitlist</a>
```

### Iframe
```html
<iframe
  src="https://yoursite.com/forms/waitlist"
  style="width:100%; height:600px; border:none;">
</iframe>
```

## Custom Styling

### Via Form Config
```yaml
styles:
  primaryColor: "#FF5733"
  fontFamily: "Helvetica, sans-serif"
  borderRadius: "4px"
```

### Via External Stylesheet
```yaml
styles:
  stylesheet: "https://yoursite.com/my-theme.css"
```

### Available CSS Variables

Override in your stylesheet:

```css
.form-builder {
  --fb-primary: #4F46E5;           /* Primary color */
  --fb-primary-hover: #4338CA;     /* Hover state */
  --fb-error: #DC2626;              /* Error color */
  --fb-success: #16A34A;            /* Success color */
  --fb-bg: #FFFFFF;                 /* Background */
  --fb-text: #1F2937;               /* Text color */
  --fb-border: #D1D5DB;             /* Border color */
  --fb-radius: 8px;                 /* Border radius */
  --fb-font: system-ui, sans-serif; /* Font family */
}
```

## Deployment

### 1. Create Production Supabase Project

For production, you need a hosted Supabase instance:

1. Go to [supabase.com](https://supabase.com) and create a new project (free tier is fine)
2. Wait for the project to initialize (~2 minutes)
3. Go to Settings → API and copy:
   - Project URL
   - `anon` public key

### 2. Set Up Production Database

Generate and copy your migration SQL:

```bash
npm run generate-tables
```

In your Supabase project:
1. Open SQL Editor
2. Paste the generated SQL
3. Run it to create your tables

Alternatively, use Supabase CLI to push migrations:

```bash
# Link to your production project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

### 3. Deploy to Vercel

1. Push your code to GitHub
2. Import project on [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard (see below)
4. Deploy!

Vercel will automatically:
- Build your Next.js app
- Deploy on every git push
- Handle serverless functions

### 4. Production Environment Variables

Add these in Vercel Project Settings → Environment Variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
SUPABASE_SECRET_KEY=sb_secret_your-key
RESEND_API_KEY=your-resend-api-key
```

**Important:**
- Don't use your local Supabase credentials in production!
- The secret key should only be used server-side (it's not exposed to the browser)

### 5. Configure Resend for Email Notifications

If using email notifications:

1. Sign up at [resend.com](https://resend.com) (3,000 emails/month free)
2. Verify your domain (or use `onboarding@resend.dev` for testing)
3. Create an API key
4. Update `src/pages/api/submit.ts` to use your verified domain:

```typescript
from: 'Form Submission <noreply@yourdomain.com>'
```

## Project Structure

```
form-submission/
├── forms/                    # Form YAML definitions
│   └── waitlist.yaml
├── supabase/                 # Supabase configuration
│   ├── migrations/           # Auto-generated SQL migrations
│   └── config.toml           # Supabase CLI config
├── src/
│   ├── components/
│   │   ├── FormRenderer.tsx  # Main form component
│   │   ├── FormWrapper.tsx   # Styling wrapper
│   │   └── fields/           # Field components
│   ├── lib/
│   │   ├── schema.ts         # TypeScript types
│   │   ├── validation.ts     # Zod schemas
│   │   └── supabase.ts       # Supabase client
│   ├── pages/
│   │   ├── api/
│   │   │   └── submit.ts     # Submission API
│   │   ├── forms/
│   │   │   └── [formId].tsx  # Dynamic form pages
│   │   └── index.tsx         # Landing page
│   └── styles/
│       └── globals.css       # Global styles
├── scripts/
│   ├── generate-tables.ts    # SQL generation script
│   └── migrate-tables.ts     # Auto-create migrations
└── package.json
```

## Local Development Workflow

### Supabase Commands

```bash
# Start local Supabase (PostgreSQL + Studio UI)
npm run supabase:start

# Check status of Supabase services
npm run supabase:status

# Stop Supabase services
npm run supabase:stop

# Reset database (drops all data, reapplies migrations)
npm run supabase:reset
```

### Database Migrations

```bash
# Generate migration from YAML forms
npm run db:migrate

# This creates a timestamped SQL file in supabase/migrations/

# Apply migrations
npm run supabase:reset
```

### Development Workflow

1. **Start services:**
   ```bash
   npm run supabase:start  # Start database
   npm run dev             # Start Next.js
   ```

2. **Create or modify forms:**
   - Edit YAML files in `/forms`
   - Run `npm run db:migrate` to generate migration
   - Run `npm run supabase:reset` to apply changes

3. **Test your forms:**
   - Visit `http://localhost:3000/forms/{formId}`
   - Submit test data
   - View in Supabase Studio at `http://localhost:54323`

4. **Stop services when done:**
   ```bash
   npm run supabase:stop
   ```

### Useful Supabase URLs (Local)

- **API:** `http://localhost:54321`
- **Studio:** `http://localhost:54323`
- **Database:** `postgresql://postgres:postgres@localhost:54322/postgres`

### Reset Everything

If you need a fresh start:

```bash
npm run supabase:stop
supabase db reset --linked-db=local
npm run supabase:start
npm run db:migrate
npm run supabase:reset
```

## FAQ

### How do I view submissions?

**Local development:**
- Open Supabase Studio at `http://localhost:54323`
- Navigate to "Table Editor"
- Select your form's table
- View submissions in real-time

**Production:**
- Log in to [app.supabase.com](https://app.supabase.com)
- Select your project
- Click "Table Editor"
- View, filter, sort, and export data

### How do I prevent spam?

Built-in honeypot protection catches most bots. For additional protection:
- Add rate limiting in the API route
- Use Cloudflare Turnstile
- Add more validation rules

### Can I add custom validation?

Yes! Edit `src/lib/validation.ts` and add custom Zod validators.

### How do I add a new field type?

1. Add type to `src/lib/schema.ts`
2. Create component in `src/components/fields/`
3. Register in `src/components/fields/index.ts`
4. Update table generation in `scripts/migrate-tables.ts`
5. Run `npm run db:migrate` and `npm run supabase:reset`

### What's the cost at scale?

- **Supabase free tier:** 500MB database, 50,000 monthly active users
- **Vercel free tier:** 100GB bandwidth, unlimited requests
- **Resend free tier:** 3,000 emails/month

For a form receiving 1,000 submissions/week:
- Storage: ~50MB/year
- **Total cost: $0**

### How do I backup my data?

Export from Supabase:
1. Table Editor → your table
2. Click "..." → "Download as CSV"

Or set up automatic backups with Supabase Pro ($25/mo).

## Contributing

Issues and pull requests welcome!

## License

MIT
