-- Blog Articles Table for Admin-managed blog content
CREATE TABLE IF NOT EXISTS blog_articles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Getting Started',
  pillar TEXT,
  keywords TEXT[] DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  image_url TEXT,
  featured BOOLEAN DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  read_time TEXT DEFAULT '5 min read',
  author TEXT DEFAULT 'Section 8 Landlord Cashflow Academy Team',
  views INTEGER DEFAULT 0,
  search_position REAL,
  performing_keywords TEXT[] DEFAULT '{}',
  meta_title TEXT,
  meta_description TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast slug lookups
CREATE INDEX IF NOT EXISTS idx_blog_articles_slug ON blog_articles(slug);
-- Index for listing published articles
CREATE INDEX IF NOT EXISTS idx_blog_articles_status ON blog_articles(status, published_at DESC);
-- Index for category filtering
CREATE INDEX IF NOT EXISTS idx_blog_articles_category ON blog_articles(category);

-- RLS policies
ALTER TABLE blog_articles ENABLE ROW LEVEL SECURITY;

-- Public can read published articles
CREATE POLICY "Public can read published blog articles"
  ON blog_articles FOR SELECT
  USING (status = 'published');

-- Service role can do everything (admin API uses service role key)
CREATE POLICY "Service role full access to blog articles"
  ON blog_articles FOR ALL
  USING (true)
  WITH CHECK (true);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_blog_articles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER blog_articles_updated_at
  BEFORE UPDATE ON blog_articles
  FOR EACH ROW
  EXECUTE FUNCTION update_blog_articles_updated_at();
