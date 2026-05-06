-- AI 学习门户数据库初始化脚本
-- 在 Supabase SQL Editor 中执行

-- 1. 用户资料表
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'creator', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 课程表
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  cover_image_url TEXT,
  price INTEGER NOT NULL DEFAULT 0, -- 单位：分，0=免费
  category TEXT NOT NULL DEFAULT 'AI基础',
  difficulty TEXT NOT NULL DEFAULT '初学者' CHECK (difficulty IN ('初学者', '中级', '高级')),
  instructor_name TEXT,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  resource_type TEXT NOT NULL DEFAULT 'course',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. 章节表
CREATE TABLE IF NOT EXISTS chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  duration INTEGER DEFAULT 0, -- 秒
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_free_preview BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. 购买记录表
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  course_id UUID NOT NULL REFERENCES courses(id),
  stripe_session_id TEXT,
  amount INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'refunded')),
  purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. 学习进度表
CREATE TABLE IF NOT EXISTS user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  chapter_id UUID NOT NULL REFERENCES chapters(id),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, chapter_id)
);

-- ========== RLS 策略 ==========

-- profiles: 用户只能读写自己的
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);

-- courses: 所有人可读已发布，管理员可全部CRUD
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "courses_select_published" ON courses FOR SELECT USING (is_published = TRUE);
CREATE POLICY "courses_admin_all" ON courses FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- chapters: 已购用户或 free_preview 可读
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "chapters_select_free" ON chapters FOR SELECT USING (is_free_preview = TRUE);
CREATE POLICY "chapters_select_purchased" ON chapters FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM purchases
    WHERE purchases.user_id = auth.uid()
    AND purchases.course_id = chapters.course_id
    AND purchases.status = 'completed'
  )
);
CREATE POLICY "chapters_admin_all" ON chapters FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- purchases: 用户只能读自己的
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "purchases_select_own" ON purchases FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "purchases_insert_own" ON purchases FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "purchases_admin_select" ON purchases FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- user_progress: 用户只能读写自己的
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "progress_select_own" ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "progress_insert_own" ON user_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "progress_update_own" ON user_progress FOR UPDATE USING (auth.uid() = user_id);

-- ========== 触发器：注册时自动创建 profile ==========
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
