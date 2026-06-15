-- =============================================================================
-- 0002: Anonymous board (동아리장에게 전하는 말)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.anonymous_posts (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  content    TEXT        NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.anonymous_posts ENABLE ROW LEVEL SECURITY;

-- Anyone (including anonymous visitors) can read posts
CREATE POLICY "anon_posts_select_all"
  ON public.anonymous_posts FOR SELECT
  USING (true);

-- Anyone can post (truly anonymous, no auth required)
CREATE POLICY "anon_posts_insert_all"
  ON public.anonymous_posts FOR INSERT
  WITH CHECK (char_length(content) BETWEEN 1 AND 500);

-- Seed example posts
INSERT INTO public.anonymous_posts (content) VALUES
  ('컬러토마토를 키우고 싶어요'),
  ('경작동아리를 통해 좋은 경험을 쌓을 수 있었어요 :)');
