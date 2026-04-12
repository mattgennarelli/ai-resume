-- Run this in the Supabase SQL Editor (https://supabase.com/dashboard → SQL Editor)

CREATE TABLE chat_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  session_id text,
  visitor_ip text,
  user_agent text,
  referer text,
  page_referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  country text,
  city text,
  region text,
  user_message text,
  assistant_response text,
  error text,
  response_time_ms integer,
  message_count integer
);

-- Index for querying by time
CREATE INDEX idx_chat_logs_created_at ON chat_logs (created_at DESC);

-- Index for filtering errors
CREATE INDEX idx_chat_logs_error ON chat_logs (error) WHERE error IS NOT NULL;

-- Enable Row Level Security (required by Supabase)
ALTER TABLE chat_logs ENABLE ROW LEVEL SECURITY;

-- Allow inserts from the anon key (the API route uses this)
CREATE POLICY "Allow anonymous inserts" ON chat_logs
  FOR INSERT WITH CHECK (true);

-- Only allow reads from authenticated/service role (you in the dashboard)
CREATE POLICY "Allow service role reads" ON chat_logs
  FOR SELECT USING (auth.role() = 'service_role');
