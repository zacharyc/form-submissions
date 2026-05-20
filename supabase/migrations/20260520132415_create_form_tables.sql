-- Auto-generated migration from form definitions
-- Generated at: 2026-05-20T13:24:15.540Z


-- Table for waitlist form
CREATE TABLE IF NOT EXISTS waitlist_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  interests TEXT[],
  experience TEXT NOT NULL,
  start_date DATE,
  comments TEXT,
  metadata JSONB
);

-- Enable Row Level Security
ALTER TABLE waitlist_submissions ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Allow public inserts" ON waitlist_submissions;

-- Allow anonymous inserts only (no reads, updates, or deletes)
CREATE POLICY "Allow public inserts" ON waitlist_submissions
  FOR INSERT TO anon WITH CHECK (true);

-- Create index on created_at for better query performance
CREATE INDEX IF NOT EXISTS waitlist_submissions_created_at_idx ON waitlist_submissions(created_at DESC);

