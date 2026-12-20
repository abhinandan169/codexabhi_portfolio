-- =============================================================================
-- Portfolio & Admin CMS — Complete Idempotent Supabase Schema
-- Safe to run multiple times in Supabase SQL Editor.
-- =============================================================================

-- 1. SINGLETON TABLES (Fixed id = 1 constraint)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profile (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name text NOT NULL DEFAULT 'Abhinandan Kumar',
  role text NOT NULL DEFAULT 'BCA Student & Aspiring Software Engineer',
  intro text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  typing_texts text[] NOT NULL DEFAULT ARRAY['Python Developer', 'Software Engineer', 'Problem Solver'],
  photo text NOT NULL DEFAULT '',
  logo_text text NOT NULL DEFAULT '</>',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT 'India · Open to Remote & Full-Time Roles',
  available_for_hire boolean NOT NULL DEFAULT true,
  years_coding text NOT NULL DEFAULT '2+',
  projects_completed text NOT NULL DEFAULT '12+',
  dsa_problems text NOT NULL DEFAULT '250+',
  github_username text NOT NULL DEFAULT 'abhinandan169',
  footer_tagline text NOT NULL DEFAULT '',
  currently_learning text[] NOT NULL DEFAULT ARRAY['FastAPI', 'React', 'System Design Basics'],
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.resume (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  resume_url text NOT NULL DEFAULT '',
  resume_preview_image text NOT NULL DEFAULT '',
  resume_file_name text NOT NULL DEFAULT 'Abhinandan_Kumar_Resume.pdf',
  resume_chips text[] NOT NULL DEFAULT ARRAY['Skills', 'Projects', 'Education', 'Certificates'],
  show_resume_chips boolean NOT NULL DEFAULT true,
  resume_file_type text NOT NULL DEFAULT '',
  resume_file_size text NOT NULL DEFAULT '',
  resume_updated_at text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.about (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  bio text NOT NULL DEFAULT '',
  cards jsonb NOT NULL DEFAULT '[]'::jsonb,
  cta_title text NOT NULL DEFAULT 'Let''s build something great together.',
  cta_text text NOT NULL DEFAULT 'Currently available for full-time roles, freelance, and collaborations.',
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  display_mode text NOT NULL DEFAULT 'single',
  status text NOT NULL DEFAULT 'published',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.theme (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  hero_3d_enabled boolean NOT NULL DEFAULT true,
  effect_strength text NOT NULL DEFAULT 'medium' CHECK (effect_strength IN ('low', 'medium', 'high')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Idempotent migration for existing databases
ALTER TABLE public.theme ADD COLUMN IF NOT EXISTS hero_3d_enabled boolean NOT NULL DEFAULT true;
ALTER TABLE public.theme ADD COLUMN IF NOT EXISTS effect_strength text NOT NULL DEFAULT 'medium';

CREATE TABLE IF NOT EXISTS public.sections (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  visibility jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.seo (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  title text NOT NULL DEFAULT 'Abhinandan Kumar — BCA Student & Aspiring Software Engineer',
  meta_description text NOT NULL DEFAULT '',
  og_title text NOT NULL DEFAULT '',
  og_description text NOT NULL DEFAULT '',
  canonical_url text NOT NULL DEFAULT 'https://abhinandankumar.dev',
  keywords text NOT NULL DEFAULT '',
  favicon_url text NOT NULL DEFAULT '/favicon.ico',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.widgets (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.analytics (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  total_views integer NOT NULL DEFAULT 0,
  resume_downloads integer NOT NULL DEFAULT 0,
  unique_visitors integer NOT NULL DEFAULT 0,
  project_clicks integer NOT NULL DEFAULT 0,
  views_by_day jsonb NOT NULL DEFAULT '[]'::jsonb,
  devices jsonb NOT NULL DEFAULT '[]'::jsonb,
  browsers jsonb NOT NULL DEFAULT '[]'::jsonb,
  traffic_sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id text PRIMARY KEY DEFAULT ('evt_' || extract(epoch from now())::bigint || '_' || floor(random() * 100000)::int),
  event_type text NOT NULL,
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. COLLECTION TABLES
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.skills (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Backend',
  level integer NOT NULL DEFAULT 80,
  status text NOT NULL DEFAULT 'published',
  icon text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tech_stack (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Languages',
  icon_code text NOT NULL DEFAULT 'TK',
  logo_url text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  level text NOT NULL DEFAULT 'Comfortable',
  level_dots integer NOT NULL DEFAULT 4,
  sort_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.coding_profiles (
  id text PRIMARY KEY,
  platform text NOT NULL,
  handle text NOT NULL DEFAULT '',
  rating text NOT NULL DEFAULT '',
  metric_label text NOT NULL DEFAULT 'Problems Solved',
  detail text NOT NULL DEFAULT '',
  badge text NOT NULL DEFAULT '',
  brand_color text NOT NULL DEFAULT '#E53935',
  url text NOT NULL DEFAULT '',
  icon_name text NOT NULL DEFAULT 'Code2',
  sort_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.projects (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Python',
  role text NOT NULL DEFAULT '',
  duration text NOT NULL DEFAULT '',
  tech text[] NOT NULL DEFAULT ARRAY[]::text[],
  image text NOT NULL DEFAULT '',
  preview_video text NOT NULL DEFAULT '',
  preview_gif text NOT NULL DEFAULT '',
  github_url text NOT NULL DEFAULT '',
  live_url text NOT NULL DEFAULT '',
  pinned boolean NOT NULL DEFAULT false,
  hidden boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'published',
  date text NOT NULL DEFAULT '',
  highlights text[] NOT NULL DEFAULT ARRAY[]::text[],
  problem text NOT NULL DEFAULT '',
  solution text NOT NULL DEFAULT '',
  features text[] NOT NULL DEFAULT ARRAY[]::text[],
  challenges text NOT NULL DEFAULT '',
  learnings text NOT NULL DEFAULT '',
  gallery text[] NOT NULL DEFAULT ARRAY[]::text[],
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  cover_image text NOT NULL DEFAULT '',
  tags text[] NOT NULL DEFAULT ARRAY[]::text[],
  reading_time text NOT NULL DEFAULT '4 min read',
  published_at text NOT NULL DEFAULT '',
  updated_at_text text NOT NULL DEFAULT '',
  author jsonb NOT NULL DEFAULT '{"name":"Abhinandan Kumar","avatar":"","role":"BCA Student & Python Developer"}'::jsonb,
  featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'published',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.experience (
  id text PRIMARY KEY,
  role text NOT NULL,
  company text NOT NULL DEFAULT '',
  employment_type text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  start_date text NOT NULL DEFAULT '',
  end_date text NOT NULL DEFAULT '',
  currently_working boolean NOT NULL DEFAULT false,
  period text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  technologies text[] NOT NULL DEFAULT ARRAY[]::text[],
  company_logo text NOT NULL DEFAULT '',
  achievements text[] NOT NULL DEFAULT ARRAY[]::text[],
  sort_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.education (
  id text PRIMARY KEY,
  degree text NOT NULL,
  college text NOT NULL DEFAULT '',
  university text NOT NULL DEFAULT '',
  year text NOT NULL DEFAULT '',
  grade_type text NOT NULL DEFAULT '',
  grade_value text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.certificates (
  id text PRIMARY KEY,
  title text NOT NULL,
  issuer text NOT NULL DEFAULT '',
  issue_date text NOT NULL DEFAULT '',
  credential_url text NOT NULL DEFAULT '',
  image text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'published',
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id text PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  avatar text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  rating integer NOT NULL DEFAULT 5,
  status text NOT NULL DEFAULT 'published',
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.counters (
  id text PRIMARY KEY,
  label text NOT NULL,
  value integer NOT NULL DEFAULT 0,
  prefix text NOT NULL DEFAULT '',
  suffix text NOT NULL DEFAULT '+',
  icon_name text NOT NULL DEFAULT 'Code2',
  status text NOT NULL DEFAULT 'published',
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.social_links (
  id text PRIMARY KEY,
  platform text NOT NULL,
  label text NOT NULL,
  url text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'Globe',
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.media (
  id text PRIMARY KEY,
  name text NOT NULL,
  url text NOT NULL,
  storage_path text NOT NULL DEFAULT '',
  size text NOT NULL DEFAULT '0 KB',
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.messages (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT 'Portfolio Inquiry',
  message text NOT NULL,
  date timestamptz NOT NULL DEFAULT now(),
  read boolean NOT NULL DEFAULT false,
  starred boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id text PRIMARY KEY,
  title text NOT NULL,
  message text NOT NULL,
  date timestamptz NOT NULL DEFAULT now(),
  read boolean NOT NULL DEFAULT false,
  type text NOT NULL DEFAULT 'message'
);

CREATE TABLE IF NOT EXISTS public.activity_logs (
  id text PRIMARY KEY,
  action text NOT NULL,
  entity text NOT NULL,
  details text NOT NULL,
  timestamp timestamptz NOT NULL DEFAULT now()
);

-- 3. HELPER RPC & TRIGGERS
-- -----------------------------------------------------------------------------

-- Safe public analytics event tracker (SECURITY DEFINER so anon cannot directly read/update analytics)
CREATE OR REPLACE FUNCTION public.track_portfolio_event(event_type text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.analytics_events (id, event_type, created_at)
  VALUES ('evt_' || extract(epoch from now())::bigint || '_' || floor(random() * 100000)::int, event_type, now());

  IF event_type = 'view' THEN
    UPDATE public.analytics
    SET total_views = total_views + 1,
        unique_visitors = unique_visitors + 1,
        updated_at = now()
    WHERE id = 1;
  ELSIF event_type = 'resume' THEN
    UPDATE public.analytics
    SET resume_downloads = resume_downloads + 1,
        updated_at = now()
    WHERE id = 1;
    INSERT INTO public.notifications (id, title, message, date, read, type)
    VALUES ('notif_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)::int, 'Resume Downloaded', 'A visitor downloaded your resume PDF.', now(), false, 'system');
  ELSIF event_type = 'project_click' THEN
    UPDATE public.analytics
    SET project_clicks = project_clicks + 1,
        updated_at = now()
    WHERE id = 1;
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.track_portfolio_event(text) TO anon, authenticated;

-- Auto-create an unread admin notification when a contact message is submitted
CREATE OR REPLACE FUNCTION public.handle_new_message_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (id, title, message, date, read, type)
  VALUES (
    'notif_' || NEW.id,
    'New Inbound Message',
    NEW.name || ' sent a message: ' || COALESCE(NULLIF(NEW.subject, ''), 'Portfolio Inquiry'),
    COALESCE(NEW.date, now()),
    false,
    'message'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_new_message_notify ON public.messages;
CREATE TRIGGER on_new_message_notify
AFTER INSERT ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_message_notification();

-- 4. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------

ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.theme ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.widgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tech_stack ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coding_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Public Singletons: Anyone can read, only authenticated admin can write
DO $$
DECLARE
  t text;
  singleton_tables text[] := ARRAY['profile', 'resume', 'about', 'theme', 'sections', 'seo', 'widgets'];
BEGIN
  FOREACH t IN ARRAY singleton_tables LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Public read %s" ON public.%I;', t, t);
    EXECUTE format('CREATE POLICY "Public read %s" ON public.%I FOR SELECT TO anon, authenticated USING (true);', t, t);

    EXECUTE format('DROP POLICY IF EXISTS "Admin write %s" ON public.%I;', t, t);
    EXECUTE format('CREATE POLICY "Admin write %s" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true);', t, t);
  END LOOP;
END $$;

-- Analytics Summary & Events: Admin-only read/manage; Anon can INSERT events only
DROP POLICY IF EXISTS "Public read analytics" ON public.analytics;
DROP POLICY IF EXISTS "Admin write analytics" ON public.analytics;
DROP POLICY IF EXISTS "Admin manage analytics" ON public.analytics;
CREATE POLICY "Admin manage analytics" ON public.analytics
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anon insert analytics_events" ON public.analytics_events;
CREATE POLICY "Anon insert analytics_events" ON public.analytics_events
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Admin read analytics_events" ON public.analytics_events;
CREATE POLICY "Admin read analytics_events" ON public.analytics_events
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Admin delete analytics_events" ON public.analytics_events;
CREATE POLICY "Admin delete analytics_events" ON public.analytics_events
  FOR DELETE TO authenticated USING (true);

-- Published Collections: Anon sees published only; Authenticated sees & manages all
DO $$
DECLARE
  t text;
  pub_tables text[] := ARRAY['skills', 'tech_stack', 'coding_profiles', 'projects', 'blog_posts', 'experience', 'education', 'certificates', 'testimonials', 'counters'];
BEGIN
  FOREACH t IN ARRAY pub_tables LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Anon read published %s" ON public.%I;', t, t);
    EXECUTE format('CREATE POLICY "Anon read published %s" ON public.%I FOR SELECT TO anon USING (status = ''published'');', t, t);

    EXECUTE format('DROP POLICY IF EXISTS "Admin full %s" ON public.%I;', t, t);
    EXECUTE format('CREATE POLICY "Admin full %s" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true);', t, t);
  END LOOP;
END $$;

-- Social Links: Anon sees enabled only; Admin manages all
DROP POLICY IF EXISTS "Anon read enabled social_links" ON public.social_links;
CREATE POLICY "Anon read enabled social_links" ON public.social_links
  FOR SELECT TO anon USING (enabled = true);

DROP POLICY IF EXISTS "Admin full social_links" ON public.social_links;
CREATE POLICY "Admin full social_links" ON public.social_links
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Messages: Anon & Auth can INSERT (Contact Form); Only Admin can read/update/delete
DROP POLICY IF EXISTS "Anyone can submit message" ON public.messages;
CREATE POLICY "Anyone can submit message" ON public.messages
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage messages" ON public.messages;
CREATE POLICY "Admin manage messages" ON public.messages
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Admin update messages" ON public.messages;
CREATE POLICY "Admin update messages" ON public.messages
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin delete messages" ON public.messages;
CREATE POLICY "Admin delete messages" ON public.messages
  FOR DELETE TO authenticated USING (true);

-- Private Admin Tables (media, notifications, activity_logs)
DROP POLICY IF EXISTS "Admin manage media" ON public.media;
CREATE POLICY "Admin manage media" ON public.media
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage notifications" ON public.notifications;
CREATE POLICY "Admin manage notifications" ON public.notifications
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage activity_logs" ON public.activity_logs;
CREATE POLICY "Admin manage activity_logs" ON public.activity_logs
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 5. SUPABASE STORAGE BUCKET & POLICIES
-- -----------------------------------------------------------------------------

-- Create public storage bucket for images, videos, and resume PDFs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  20971520,
  ARRAY[
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'image/x-icon',
    'application/pdf',
    'video/mp4',
    'video/webm',
    'text/plain'
  ]
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read portfolio-media" ON storage.objects;
CREATE POLICY "Public read portfolio-media" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "Admin upload portfolio-media" ON storage.objects;
CREATE POLICY "Admin upload portfolio-media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "Admin update portfolio-media" ON storage.objects;
CREATE POLICY "Admin update portfolio-media" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'portfolio-media')
  WITH CHECK (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "Admin delete portfolio-media" ON storage.objects;
CREATE POLICY "Admin delete portfolio-media" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'portfolio-media');

-- 6. SEED DATA (Safe ON CONFLICT DO NOTHING so existing edits are preserved)
-- -----------------------------------------------------------------------------

INSERT INTO public.profile (
  id, name, role, intro, bio, typing_texts, photo, logo_text, email, phone,
  location, available_for_hire, years_coding, projects_completed, dsa_problems,
  github_username, footer_tagline, currently_learning
)
VALUES (
  1,
  'Abhinandan Kumar',
  'BCA Student & Aspiring Software Engineer',
  'I''m a BCA student and aspiring Software Engineer with a strong interest in Python, OOPs, Data Structures & Algorithms, and SQL. I enjoy building projects, solving coding problems, and continuously improving my skills.',
  'I am a BCA student passionate about software development and computer science fundamentals. My main focus is on Python programming, Object-Oriented Programming (OOPs), Data Structures & Algorithms, and SQL. I enjoy building projects, solving coding problems, and learning new tools.',
  ARRAY['Python Developer', 'Software Engineer', 'Problem Solver'],
  '',
  '</>',
  'mrabhinandan69@gmail.com',
  '',
  'India · Open to Remote & Full-Time Roles',
  true,
  '2+',
  '12+',
  '250+',
  'abhinandan169',
  'BCA student & aspiring Software Engineer building clean Python and web projects.',
  ARRAY['FastAPI', 'React', 'System Design Basics']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.resume (
  id, resume_url, resume_preview_image, resume_file_name, resume_chips,
  show_resume_chips, resume_file_type, resume_file_size, resume_updated_at
)
VALUES (
  1,
  '',
  '',
  'Abhinandan_Kumar_Resume.pdf',
  ARRAY['Skills', 'Projects', 'Education', 'Certificates'],
  true,
  '',
  '',
  ''
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.about (
  id, bio, cards, cta_title, cta_text, images, display_mode, status
)
VALUES (
  1,
  'I am a BCA student and aspiring software engineer with a strong interest in Python, OOPs, Data Structures & Algorithms, and SQL. I enjoy building projects, solving coding problems, and continuously improving my skills.',
  '[
    {"id":"1","icon":"Code2","title":"Problem Solver","desc":"Solving DSA problems regularly."},
    {"id":"2","icon":"Zap","title":"Fast Shipper","desc":"From idea to working project quickly."},
    {"id":"3","icon":"Sparkles","title":"Clean Code","desc":"Simple, readable and easy to maintain."}
  ]'::jsonb,
  'Let''s build something great together.',
  'Currently available for full-time roles, freelance, and collaborations.',
  '[]'::jsonb,
  'single',
  'published'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.theme (id, settings, hero_3d_enabled, effect_strength)
VALUES (
  1,
  '{
    "lightPreset": "red",
    "stylePreset": "modern",
    "darkPreset": "dark",
    "isDark": false,
    "primaryColor": "#E53935",
    "primaryHover": "#C62828",
    "primaryLight": "#FFEBEE",
    "fontFamily": "DM Sans",
    "borderRadius": 12,
    "buttonStyle": "pill",
    "cardStyle": "filled",
    "shadowIntensity": "medium",
    "backgroundStyle": "solid",
    "navbarStyle": "blur",
    "scrollbarStyle": "rounded",
    "cursorStyle": "default",
    "animationSpeed": "normal",
    "animationsEnabled": true,
    "glassEffect": true,
    "allowVisitorCustomization": true,
    "defaultMode": "day",
    "defaultAccent": "red",
    "customAccentHex": "",
    "cardBorderEffect": "accent",
    "effects3dEnabled": true,
    "hero3dEnabled": true,
    "effectStrength": "medium",
    "designVariant": "classic",
    "monoFontFamily": "JetBrains Mono"
  }'::jsonb,
  true,
  'medium'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.sections (id, visibility)
VALUES (
  1,
  '{
    "hero": true,
    "about": true,
    "counters": true,
    "skills": true,
    "projects": true,
    "blog": true,
    "tech_stack": true,
    "coding_profiles": true,
    "github_activity": true,
    "experience": true,
    "journey": true,
    "certificates": true,
    "education": true,
    "testimonials": true,
    "resume": true,
    "hire_me": true,
    "contact": true,
    "floating_action": true,
    "live_info": true
  }'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.seo (
  id, title, meta_description, og_title, og_description, canonical_url, keywords, favicon_url
)
VALUES (
  1,
  'Abhinandan Kumar — BCA Student & Aspiring Software Engineer',
  'Portfolio of Abhinandan Kumar, BCA student and aspiring software engineer skilled in Python, OOPs, Data Structures & Algorithms, and SQL.',
  'Abhinandan Kumar — Developer Portfolio',
  'Explore Python projects, coding problems, and technical skills of Abhinandan Kumar.',
  'https://abhinandankumar.dev',
  'Abhinandan Kumar, Python Developer, BCA Student, Software Engineer, Data Structures, OOPs, SQL',
  '/favicon.ico'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.widgets (id, settings)
VALUES (
  1,
  '{
    "githubUsername": "abhinandan169",
    "githubEnabled": true,
    "showCalendar": true,
    "showStats": true,
    "showStreak": true,
    "showLanguages": true,
    "liveInfoOnline": true,
    "liveInfoVisitors": 18,
    "liveInfoViews": 420,
    "liveInfoLastUpdated": "Today at 10:00 AM",
    "liveInfoDismissible": true
  }'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.analytics (
  id, total_views, resume_downloads, unique_visitors, project_clicks,
  views_by_day, devices, browsers, traffic_sources
)
VALUES (
  1,
  1420,
  84,
  620,
  410,
  '[
    {"date":"Mon","views":80,"visitors":55},
    {"date":"Tue","views":110,"visitors":72},
    {"date":"Wed","views":140,"visitors":95},
    {"date":"Thu","views":180,"visitors":120},
    {"date":"Fri","views":220,"visitors":150},
    {"date":"Sat","views":190,"visitors":130},
    {"date":"Sun","views":210,"visitors":140}
  ]'::jsonb,
  '[
    {"name":"Desktop (Mac / Windows / Linux)","value":65},
    {"name":"Mobile (Android / iOS)","value":30},
    {"name":"Tablet","value":5}
  ]'::jsonb,
  '[
    {"name":"Chrome","value":65},
    {"name":"Firefox","value":18},
    {"name":"Safari","value":12},
    {"name":"Edge / Other","value":5}
  ]'::jsonb,
  '[
    {"source":"GitHub Repositories","visits":520,"percentage":37},
    {"source":"LinkedIn Inbound","visits":410,"percentage":29},
    {"source":"Direct / Portfolio Link","visits":310,"percentage":22},
    {"source":"Coding Communities","visits":180,"percentage":12}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.skills (id, name, category, level, status, sort_order) VALUES
  ('1', 'Python Programming', 'Backend', 92, 'published', 1),
  ('2', 'Object-Oriented Programming (OOPs)', 'Backend', 90, 'published', 2),
  ('3', 'Data Structures & Algorithms', 'Languages', 85, 'published', 3),
  ('4', 'SQL & Database Design', 'Database', 86, 'published', 4),
  ('5', 'MySQL & SQLite', 'Database', 88, 'published', 5),
  ('6', 'HTML5 & CSS3', 'Frontend', 88, 'published', 6),
  ('7', 'JavaScript & React', 'Frontend', 80, 'published', 7),
  ('8', 'Git & GitHub', 'DevOps & Tools', 85, 'published', 8),
  ('9', 'Linux / Bash Basics', 'DevOps & Tools', 78, 'published', 9),
  ('10', 'Problem Solving & Logic', 'Languages', 90, 'published', 10)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.tech_stack (id, name, category, icon_code, logo_url, description, level, level_dots, sort_order, status) VALUES
  ('ts-1', 'Python', 'Languages', 'PY', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', 'Core programming & scripts', 'Strong', 5, 1, 'published'),
  ('ts-2', 'OOPs', 'Core CS', 'OP', '', 'Classes, objects & inheritance', 'Strong', 5, 2, 'published'),
  ('ts-3', 'Data Structures', 'Core CS', 'DS', '', 'Arrays, lists, stacks & queues', 'Comfortable', 4, 3, 'published'),
  ('ts-4', 'Algorithms', 'Core CS', 'AL', '', 'Searching, sorting & logic', 'Comfortable', 4, 4, 'published'),
  ('ts-5', 'SQL', 'Database', 'SQ', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azuresqldatabase/azuresqldatabase-original.svg', 'Queries, joins & tables', 'Strong', 4, 5, 'published'),
  ('ts-6', 'MySQL', 'Database', 'MY', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg', 'Database setup & queries', 'Comfortable', 4, 6, 'published'),
  ('ts-7', 'SQLite', 'Database', 'SL', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/sqlite/sqlite-original.svg', 'Local project data storage', 'Strong', 5, 7, 'published'),
  ('ts-8', 'Git', 'Tools', 'GT', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', 'Tracking code changes', 'Comfortable', 4, 8, 'published'),
  ('ts-9', 'GitHub', 'Tools', 'GH', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg', 'Repos & sharing projects', 'Comfortable', 4, 9, 'published'),
  ('ts-10', 'HTML & CSS', 'Languages', 'HT', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg', 'Page structure & clean styles', 'Comfortable', 4, 10, 'published'),
  ('ts-11', 'JavaScript', 'Languages', 'JS', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', 'Interactive web pages', 'Comfortable', 3, 11, 'published'),
  ('ts-12', 'VS Code', 'Tools', 'VC', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg', 'Daily code editor & debug', 'Strong', 5, 12, 'published')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.coding_profiles (id, platform, handle, rating, metric_label, detail, badge, brand_color, url, icon_name, sort_order, status) VALUES
  ('cp-1', 'LeetCode', 'abhinandan169', '250+', 'Problems Solved', 'Practicing arrays, strings, hashing, and recursion every day.', 'Daily Practice', '#FFA116', 'https://leetcode.com', 'Code2', 1, 'published'),
  ('cp-2', 'GitHub', 'abhinandan169', 'Open Source', 'Code & Projects', 'Python apps, practice repos, and portfolio builds.', 'Active', '#6E7681', 'https://github.com/abhinandan169', 'Terminal', 2, 'published'),
  ('cp-3', 'HackerRank', 'abhinandan169', '5 Stars', 'Python & SQL', 'Gold badges in Python, SQL queries, and problem solving.', 'Gold Badge', '#00EA64', 'https://hackerrank.com', 'Award', 3, 'published'),
  ('cp-4', 'Codeforces', 'abhinandan169', 'Rated', 'Contests', 'Solving timed logic and math puzzles to build speed.', 'Coder', '#1F8ACB', 'https://codeforces.com', 'Trophy', 4, 'published')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.projects (
  id, slug, title, description, category, role, duration, tech, image, github_url, live_url,
  pinned, hidden, status, date, highlights, problem, solution, features, challenges, learnings, gallery, sort_order
) VALUES
  (
    '1',
    'student-study-planner',
    'Student Study Planner',
    'A study schedule and time management application built with Python and SQLite. Helps students organize study hours, set exam goals, and review weekly progress.',
    'Python',
    'Python Developer',
    '1 Month',
    ARRAY['Python', 'SQLite', 'OOPs', 'Matplotlib'],
    '',
    'https://github.com/abhinandan169/student-study-planner',
    'https://github.com/abhinandan169/student-study-planner',
    true,
    false,
    'published',
    '2024',
    ARRAY['Weekly study schedule', 'Target countdown timer', 'Visual progress chart'],
    'Students often struggle to manage multiple subjects, track daily study hours, and prepare for upcoming exams without a simple daily planner.',
    'Built a clean Python application with an SQLite database that lets students add subjects, record study hours, and see charts of their weekly progress.',
    ARRAY['Add, edit, and delete study subjects and syllabus goals', 'Log daily study hours with notes and topic completion check', 'SQLite database to store past study history securely', 'Progress graphs showing hours spent per subject', 'Exam date reminders with days-left countdown'],
    'Designing clean Python classes for subjects, study sessions, and database helpers so that adding new features remains simple.',
    'Learned how to apply Object-Oriented Programming (OOPs) to real-world tasks and how to write reliable SQL queries in Python.',
    ARRAY[]::text[],
    1
  ),
  (
    '2',
    'rock-paper-scissors-game',
    'Rock Paper Scissors Game',
    'An interactive Python game where players compete against a computer opponent with instant scoring, round history, and rematch features.',
    'Python',
    'Python Developer',
    '2 Weeks',
    ARRAY['Python', 'Random Module', 'Conditional Logic', 'Score Tracker'],
    '',
    'https://github.com/abhinandan169/rock-paper-scissors-game',
    'https://github.com/abhinandan169/rock-paper-scissors-game',
    false,
    false,
    'published',
    '2024',
    ARRAY['Quick round evaluation', 'Scoreboard & streaks', 'Safe input validation'],
    'Classic games need strong input checks so bad typing does not break the game, plus an easy way to track scores across multiple rounds.',
    'Developed a friendly Python game that checks every move, gives instant win or lose feedback, and keeps the scoreboard updated.',
    ARRAY['Interactive game loop with clean win, loss, and tie announcements', 'Computer moves picked randomly and fairly every turn', 'Input checks that handle upper or lower case entries cleanly', 'Final score summary and rematch option at any point'],
    'Handling unexpected inputs and typos without crashing the running game loop.',
    'Mastered Python loops, conditions, functions, and building friendly console programs.',
    ARRAY[]::text[],
    2
  ),
  (
    '3',
    'snake-water-gun-game',
    'Snake Water Gun Game',
    'A traditional Indian variation of Rock-Paper-Scissors built in Python. Uses dictionary-based rule lookup for fast and clean game logic.',
    'Python',
    'Python Developer',
    '2 Weeks',
    ARRAY['Python', 'OOPs', 'Game Logic', 'Dictionaries'],
    '',
    'https://github.com/abhinandan169/snake-water-gun-game',
    'https://github.com/abhinandan169/snake-water-gun-game',
    false,
    false,
    'published',
    '2024',
    ARRAY['Traditional rule logic', 'Tournament rounds', 'Match statistics'],
    'Implementing game rules where Snake drinks Water, Water douses Gun, and Gun shoots Snake using simple, clean code instead of huge if-else trees.',
    'Designed a Python lookup dictionary that determines game outcomes in one simple step, keeping the code short and fast.',
    ARRAY['Complete rule set: Snake > Water, Water > Gun, Gun > Snake', 'Best of 3, 5, or 10 tournament rounds', 'Clean match stats and win percentage report', 'Simple replay menu to restart with one key'],
    'Designing the winning logic using a matrix dictionary map rather than long nested if-else statements.',
    'Learned how dictionary lookup tables make game code simpler and easier to read.',
    ARRAY[]::text[],
    3
  ),
  (
    '4',
    'digital-evote-india',
    'Digital e-Vote India',
    'An online Indian voting platform built with React, TypeScript, and Tailwind CSS on the frontend and Python FastAPI with SQLite on the backend, featuring EVM/VVPAT simulation and SHA-256 tamper verification.',
    'Full Stack',
    'Full Stack Developer',
    '2 Months',
    ARRAY['React', 'TypeScript', 'Tailwind CSS', 'Python', 'FastAPI', 'SQLite'],
    '',
    'https://github.com/abhinandan169/digital-evote-india',
    'https://digital-evote-india.vercel.app/',
    true,
    false,
    'published',
    '2026',
    ARRAY[
      '3-step voter identity verification & EVM/VVPAT slip preview',
      'SHA-256 vote receipt & server tamper detection check',
      'Form-6 registration, candidate comparison & admin counting'
    ],
    'Demonstrating how digital voting workflows can preserve ballot secrecy, prevent duplicate voting, and let citizens independently verify that their vote was recorded without tampering.',
    'Built an end-to-end digital voting simulator with EPIC/Aadhaar, OTP, and face verification steps, an interactive EVM booth with 7-second VVPAT slip preview, and SHA-256 receipt verification backed by FastAPI and SQLite.',
    ARRAY[
      '3-step voter verification: EPIC + Aadhaar last 4 digits, 6-digit OTP, and live camera check',
      'Interactive EVM ballot with party symbols, NOTA option, and 7-second VVPAT paper slip preview',
      'Printable digital vote receipt with Receipt ID, slip number, and SHA-256 verification hash',
      'Voter services portal for Form-6 registration, candidate comparison, and booth complaints',
      'Admin control panel with Start/Stop voting, area-wise counting, EVM-VVPAT audit, and CSV export'
    ],
    'Enforcing a strict one-person one-vote lock while keeping candidate selections private and detectable against unauthorized database modification.',
    'Gained hands-on experience connecting a React + TypeScript frontend to a Python FastAPI + SQLite backend with SHA-256 integrity checks.',
    ARRAY[]::text[],
    4
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.blog_posts (
  id, slug, title, excerpt, content, cover_image, tags, reading_time, published_at, author, featured, status
) VALUES
  (
    'post-1',
    'building-student-study-planner-python-sqlite',
    'How I Built a Student Study Planner with Python and SQLite',
    'A simple walkthrough of designing clean classes, storing study logs in SQLite, and plotting weekly progress.',
    E'## Why I Built a Study Planner\n\nKeeping track of daily study hours across multiple subjects can get messy fast. Instead of using scattered sticky notes, I wanted a simple tool built in Python that saves everything locally in SQLite.\n\n### Structuring the App with OOPs\n\nI split the program into small, easy-to-read classes:\n1. **Subject** to store subject name, goal hours, and exam date.\n2. **StudyLog** to record daily study sessions and notes.\n3. **DatabaseManager** to run safe SQL queries without duplicating code.',
    '',
    ARRAY['Python', 'SQLite', 'OOPs', 'Projects'],
    '4 min read',
    '2026-10-18',
    '{"name":"Abhinandan Kumar","avatar":"","role":"BCA Student & Python Developer"}'::jsonb,
    true,
    'published'
  ),
  (
    'post-2',
    'getting-started-with-dsa-in-python',
    'My Daily Routine for Practicing Data Structures & Algorithms',
    'How solving 2-3 small coding problems every day helped me understand arrays, hash maps, and recursion better.',
    E'## Consistency Beats Cramming\n\nWhen I started practicing DSA, hard problems felt overwhelming. Switching to a steady daily habit changed everything.\n\n### Three Steps That Worked for Me\n\n- **Understand the brute-force way first**: Always get a working answer before trying to make it faster.\n- **Draw it on paper**: Sketching pointers, stacks, or trees helps spot edge cases quickly.\n- **Review after 3 days**: Coming back to a solved problem checks whether I truly understood the logic.',
    '',
    ARRAY['DSA', 'Python', 'Problem Solving'],
    '5 min read',
    '2026-09-24',
    '{"name":"Abhinandan Kumar","avatar":"","role":"BCA Student & Python Developer"}'::jsonb,
    false,
    'published'
  ),
  (
    'post-3',
    'clean-code-habits-for-beginners',
    '5 Simple Clean Code Habits Every Student Developer Should Try',
    'Clear names, short functions, and helpful comments make your projects easier for others and your future self to read.',
    E'## Code Is Read More Than It Is Written\n\nWhen you come back to a project two months later, clear code saves hours of confusion.\n\n### Simple Habits to Start Today\n\n1. **Use clear variable names**: Pick `total_marks` instead of `tm`.\n2. **Keep functions focused**: Each function should do one main job.\n3. **Handle bad input early**: Check edge cases right at the top of a function.\n4. **Write a short README**: Explain how to run the project in 3 simple steps.',
    '',
    ARRAY['Clean Code', 'Python', 'Tips'],
    '4 min read',
    '2026-08-11',
    '{"name":"Abhinandan Kumar","avatar":"","role":"BCA Student & Python Developer"}'::jsonb,
    false,
    'published'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.experience (
  id, role, company, employment_type, location, start_date, end_date, currently_working,
  period, description, technologies, company_logo, sort_order, status
) VALUES
  (
    '1',
    'Python Developer & Student Contributor',
    'Academic Projects & Open Source',
    'Project Work',
    'Remote',
    '2023',
    'Present',
    true,
    '2023 - Present',
    'Building practical Python apps, solving data structure problems, and keeping code clean and easy to read.',
    ARRAY['Python', 'SQLite', 'OOPs', 'Git'],
    '',
    1,
    'published'
  ),
  (
    '2',
    'Coding Club Member & Peer Tutor',
    'College Tech Society',
    'Campus Role',
    'On Campus',
    '2023',
    '2024',
    false,
    '2023 - 2024',
    'Helped classmates learn Python basics, loops, functions, and simple SQL queries through weekly study sessions.',
    ARRAY['Python', 'SQL', 'Problem Solving'],
    '',
    2,
    'published'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.education (
  id, degree, college, university, year, grade_type, grade_value, description, sort_order, status
) VALUES
  (
    '1',
    'Bachelor of Computer Applications (BCA)',
    'Department of Computer Applications',
    'State University',
    '2023 - 2026',
    'CGPA',
    '8.4',
    '',
    1,
    'published'
  ),
  (
    '2',
    'Higher Secondary Certificate (12th Grade)',
    'Senior Secondary School',
    'CBSE Board',
    '2021 - 2023',
    'Percentage',
    '86',
    '',
    2,
    'published'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.certificates (id, title, issuer, issue_date, credential_url, image, status, sort_order) VALUES
  ('1', 'Python for Everybody Specialization', 'University of Michigan (Coursera)', '2024', 'https://coursera.org', '', 'published', 1),
  ('2', 'Data Structures & Algorithms in Python', 'Online Learning Platform', '2024', 'https://hackerrank.com', '', 'published', 2),
  ('3', 'SQL and Relational Database Fundamentals', 'Database Academy', '2023', 'https://leetcode.com', '', 'published', 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.testimonials (id, name, role, company, avatar, content, rating, status, sort_order) VALUES
  ('1', 'Prof. R. Sharma', 'Computer Science Faculty', 'Department of Computer Applications', '', 'Abhinandan is a disciplined learner who grasps Python and data structures concepts quickly. His code is clean, well-tested, and easy to read.', 5, 'published', 1),
  ('2', 'Vikram Patel', 'Project Teammate', 'Student Tech Group', '', 'Working with Abhinandan on software projects is always smooth. He writes clear functions, helps solve tricky bugs, and always meets deadlines.', 5, 'published', 2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.counters (id, label, value, suffix, icon_name, status, sort_order) VALUES
  ('1', 'Years Coding', 2, '+', 'Clock', 'published', 1),
  ('2', 'Projects Built', 12, '+', 'FolderGit2', 'published', 2),
  ('3', 'DSA Problems Solved', 250, '+', 'Code2', 'published', 3),
  ('4', 'GitHub Commits', 350, '+', 'GitCommit', 'published', 4)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.social_links (id, platform, label, url, icon, enabled, sort_order) VALUES
  ('1', 'github', 'GitHub', 'https://github.com/abhinandan169', 'Github', true, 1),
  ('2', 'linkedin', 'LinkedIn', 'https://linkedin.com/in/abhinandankumar', 'Linkedin', true, 2),
  ('3', 'twitter', 'Twitter / X', 'https://x.com/abhinandankumar', 'Twitter', true, 3),
  ('4', 'whatsapp', 'WhatsApp', '', 'MessageCircle', false, 4),
  ('5', 'email', 'Email', 'mailto:mrabhinandan69@gmail.com', 'Mail', true, 5),
  ('6', 'leetcode', 'LeetCode', 'https://leetcode.com', 'Code', true, 6)
ON CONFLICT (id) DO NOTHING;
