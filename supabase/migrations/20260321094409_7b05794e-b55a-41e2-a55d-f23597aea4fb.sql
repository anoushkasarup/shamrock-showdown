
-- Simple tournaments table storing full state as JSONB
-- Since this app has no auth (users just enter a name), we use anon access
CREATE TABLE public.tournaments (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read tournaments
CREATE POLICY "Anyone can read tournaments"
  ON public.tournaments FOR SELECT
  USING (true);

-- Allow anyone to create tournaments
CREATE POLICY "Anyone can create tournaments"
  ON public.tournaments FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update tournaments (vote casting)
CREATE POLICY "Anyone can update tournaments"
  ON public.tournaments FOR UPDATE
  USING (true);

-- Allow anyone to delete tournaments (reset)
CREATE POLICY "Anyone can delete tournaments"
  ON public.tournaments FOR DELETE
  USING (true);

-- Enable realtime for live sync
ALTER PUBLICATION supabase_realtime ADD TABLE public.tournaments;
