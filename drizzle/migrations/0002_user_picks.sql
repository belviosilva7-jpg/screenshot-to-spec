CREATE TABLE public.user_picks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  match_id bigint NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  market text NOT NULL,
  selection text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','won','lost','void')),
  created_at timestamptz NOT NULL DEFAULT now(),
  settled_at timestamptz
);
GRANT SELECT, INSERT, DELETE ON public.user_picks TO authenticated;
GRANT ALL ON public.user_picks TO service_role;
ALTER TABLE public.user_picks ENABLE ROW LEVEL SECURITY;
CREATE POLICY user_picks_read ON public.user_picks FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY user_picks_insert ON public.user_picks FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY user_picks_delete ON public.user_picks FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX user_picks_user_created_idx ON public.user_picks(user_id, created_at DESC);
CREATE INDEX user_picks_match_idx ON public.user_picks(match_id);
