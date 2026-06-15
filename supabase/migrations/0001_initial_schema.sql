-- =============================================================================
-- Red Flavor Lab Crew — 전체 스키마 (순서 수정: 테이블 먼저, 함수 나중)
-- =============================================================================

-- EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- =============================================================================
-- 1. TABLES (의존 순서대로)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.users (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT        NOT NULL,
  name        TEXT        NOT NULL,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.farms (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL,
  description TEXT,
  location    TEXT,
  created_by  UUID        NOT NULL REFERENCES public.users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.invite_codes (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id     UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  code        TEXT        NOT NULL UNIQUE,
  role        TEXT        NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'manager', 'member')),
  created_by  UUID        NOT NULL REFERENCES public.users(id),
  used_by     UUID        REFERENCES public.users(id),
  used_at     TIMESTAMPTZ,
  expires_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.memberships (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id     UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  user_id     UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role        TEXT        NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'manager', 'member')),
  invited_by  UUID        REFERENCES public.users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (farm_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.zones (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id     UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  name        TEXT        NOT NULL,
  description TEXT,
  crop_type   TEXT,
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  created_by  UUID        NOT NULL REFERENCES public.users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tasks (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id          UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  zone_id          UUID        REFERENCES public.zones(id) ON DELETE SET NULL,
  title            TEXT        NOT NULL,
  description      TEXT,
  task_date        DATE        NOT NULL,
  start_time       TIME,
  end_time         TIME,
  location         TEXT,
  required_members INT         NOT NULL DEFAULT 1 CHECK (required_members > 0),
  status           TEXT        NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'done', 'cancelled')),
  created_by       UUID        NOT NULL REFERENCES public.users(id),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.task_responses (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id    UUID        NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  farm_id    UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  user_id    UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status     TEXT        NOT NULL DEFAULT 'undecided' CHECK (status IN ('available', 'unavailable', 'undecided')),
  note       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (task_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.attendance (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id    UUID        NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  farm_id    UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  user_id    UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status     TEXT        NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late')),
  checked_by UUID        NOT NULL REFERENCES public.users(id),
  note       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (task_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.work_logs (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id          UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  zone_id          UUID        REFERENCES public.zones(id) ON DELETE SET NULL,
  task_id          UUID        REFERENCES public.tasks(id) ON DELETE SET NULL,
  user_id          UUID        NOT NULL REFERENCES public.users(id),
  log_date         DATE        NOT NULL,
  work_type        TEXT,
  description      TEXT,
  duration_minutes INT         CHECK (duration_minutes > 0),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.harvest_records (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id       UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  zone_id       UUID        REFERENCES public.zones(id) ON DELETE SET NULL,
  task_id       UUID        REFERENCES public.tasks(id) ON DELETE SET NULL,
  recorded_by   UUID        NOT NULL REFERENCES public.users(id),
  harvest_date  DATE        NOT NULL,
  crop_name     TEXT        NOT NULL,
  quantity      NUMERIC     NOT NULL CHECK (quantity >= 0),
  unit          TEXT        NOT NULL DEFAULT 'kg',
  quality_grade TEXT        CHECK (quality_grade IN ('A', 'B', 'C', 'discard')),
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.nutrient_records (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id     UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  zone_id     UUID        REFERENCES public.zones(id) ON DELETE SET NULL,
  task_id     UUID        REFERENCES public.tasks(id) ON DELETE SET NULL,
  recorded_by UUID        NOT NULL REFERENCES public.users(id),
  record_date DATE        NOT NULL,
  record_time TIME,
  supply_ec   NUMERIC     CHECK (supply_ec  >= 0),
  supply_ph   NUMERIC     CHECK (supply_ph  BETWEEN 0 AND 14),
  drain_ec    NUMERIC     CHECK (drain_ec   >= 0),
  drain_ph    NUMERIC     CHECK (drain_ph   BETWEEN 0 AND 14),
  water_temp  NUMERIC,
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.growth_records (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id          UUID        NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  zone_id          UUID        REFERENCES public.zones(id) ON DELETE SET NULL,
  recorded_by      UUID        NOT NULL REFERENCES public.users(id),
  record_date      DATE        NOT NULL,
  plant_height_cm  NUMERIC     CHECK (plant_height_cm  >= 0),
  leaf_count       INT         CHECK (leaf_count        >= 0),
  stem_diameter_mm NUMERIC     CHECK (stem_diameter_mm >= 0),
  pest_status      TEXT        CHECK (pest_status    IN ('none', 'low', 'medium', 'high')),
  disease_status   TEXT        CHECK (disease_status IN ('none', 'low', 'medium', 'high')),
  photo_url        TEXT,
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.anonymous_posts (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  content    TEXT        NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =============================================================================
-- 2. HELPER FUNCTIONS (테이블 생성 후에 정의)
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION fn_my_farm_role(p_farm_id UUID)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER STABLE AS $$
BEGIN
  RETURN (
    SELECT role FROM public.memberships
    WHERE farm_id = p_farm_id AND user_id = auth.uid()
  );
END;
$$;

CREATE OR REPLACE FUNCTION fn_is_farm_member(p_farm_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER STABLE AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.memberships
    WHERE farm_id = p_farm_id AND user_id = auth.uid()
  );
END;
$$;

CREATE OR REPLACE FUNCTION fn_redeem_invite_code(p_code TEXT)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_id         UUID;
  v_farm_id    UUID;
  v_role       TEXT;
  v_created_by UUID;
BEGIN
  SELECT id, farm_id, role, created_by
  INTO   v_id, v_farm_id, v_role, v_created_by
  FROM   public.invite_codes
  WHERE  code = p_code AND used_by IS NULL
    AND  (expires_at IS NULL OR expires_at > NOW())
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'invalid_code'
      USING DETAIL = 'Invite code is invalid, already used, or expired.';
  END IF;

  INSERT INTO public.memberships (farm_id, user_id, role, invited_by)
  VALUES (v_farm_id, auth.uid(), v_role, v_created_by)
  ON CONFLICT (farm_id, user_id) DO NOTHING;

  UPDATE public.invite_codes
  SET used_by = auth.uid(), used_at = NOW()
  WHERE id = v_id;

  RETURN json_build_object('farm_id', v_farm_id, 'role', v_role);
END;
$$;

-- 첫 로그인 시 농장 + 멤버십 자동 생성 (0003 통합)
CREATE OR REPLACE FUNCTION fn_handle_new_auth_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE _farm_id UUID;
BEGIN
  INSERT INTO public.users (id, email, name, avatar_url)
  VALUES (
    NEW.id, NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, avatar_url = EXCLUDED.avatar_url;

  SELECT id INTO _farm_id FROM public.farms WHERE name = '빨간맛연구소' LIMIT 1;
  IF _farm_id IS NULL THEN
    INSERT INTO public.farms (name, description, location, created_by)
    VALUES ('빨간맛연구소', '학교 온실 방울토마토 경작 동아리', '학교 온실', NEW.id)
    RETURNING id INTO _farm_id;
    INSERT INTO public.memberships (farm_id, user_id, role) VALUES (_farm_id, NEW.id, 'admin');
  ELSE
    INSERT INTO public.memberships (farm_id, user_id, role) VALUES (_farm_id, NEW.id, 'member')
    ON CONFLICT (farm_id, user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;


-- =============================================================================
-- 3. TRIGGERS
-- =============================================================================

DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION fn_handle_new_auth_user();

CREATE TRIGGER trg_users_updated_at          BEFORE UPDATE ON public.users            FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_farms_updated_at          BEFORE UPDATE ON public.farms            FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_invite_codes_updated_at   BEFORE UPDATE ON public.invite_codes     FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_memberships_updated_at    BEFORE UPDATE ON public.memberships      FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_zones_updated_at          BEFORE UPDATE ON public.zones            FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_tasks_updated_at          BEFORE UPDATE ON public.tasks            FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_task_responses_updated_at BEFORE UPDATE ON public.task_responses   FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_attendance_updated_at     BEFORE UPDATE ON public.attendance       FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_work_logs_updated_at      BEFORE UPDATE ON public.work_logs        FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_harvest_records_updated_at   BEFORE UPDATE ON public.harvest_records  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_nutrient_records_updated_at  BEFORE UPDATE ON public.nutrient_records FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_growth_records_updated_at    BEFORE UPDATE ON public.growth_records   FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();


-- =============================================================================
-- 4. INDEXES
-- =============================================================================

CREATE INDEX idx_memberships_user_id   ON public.memberships    (user_id);
CREATE INDEX idx_memberships_farm_id   ON public.memberships    (farm_id);
CREATE INDEX idx_tasks_farm_date       ON public.tasks          (farm_id, task_date);
CREATE INDEX idx_tasks_zone_id         ON public.tasks          (zone_id);
CREATE INDEX idx_task_responses_task   ON public.task_responses (task_id);
CREATE INDEX idx_task_responses_user   ON public.task_responses (farm_id, user_id);
CREATE INDEX idx_attendance_task       ON public.attendance      (task_id);
CREATE INDEX idx_attendance_farm_user  ON public.attendance      (farm_id, user_id);
CREATE INDEX idx_work_logs_farm_date   ON public.work_logs      (farm_id, log_date);
CREATE INDEX idx_work_logs_user        ON public.work_logs      (user_id);
CREATE INDEX idx_harvest_farm_date     ON public.harvest_records (farm_id, harvest_date);
CREATE INDEX idx_harvest_zone          ON public.harvest_records (zone_id);
CREATE INDEX idx_nutrient_farm_date    ON public.nutrient_records (farm_id, record_date);
CREATE INDEX idx_nutrient_zone         ON public.nutrient_records (zone_id);
CREATE INDEX idx_growth_farm_zone_date ON public.growth_records  (farm_id, zone_id, record_date);


-- =============================================================================
-- 5. ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE public.users            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farms            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invite_codes     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zones            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_responses   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_logs        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.harvest_records  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrient_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_records   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anonymous_posts  ENABLE ROW LEVEL SECURITY;

-- users
CREATE POLICY "users_select" ON public.users FOR SELECT TO authenticated
  USING (id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.memberships m1 JOIN public.memberships m2 ON m1.farm_id = m2.farm_id
    WHERE m1.user_id = auth.uid() AND m2.user_id = public.users.id
  ));
CREATE POLICY "users_insert_own"  ON public.users FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "users_update_own"  ON public.users FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- farms
CREATE POLICY "farms_select_member"         ON public.farms FOR SELECT TO authenticated USING (fn_is_farm_member(id));
CREATE POLICY "farms_insert_authenticated"  ON public.farms FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());
CREATE POLICY "farms_update_admin"          ON public.farms FOR UPDATE TO authenticated USING (fn_my_farm_role(id) = 'admin') WITH CHECK (fn_my_farm_role(id) = 'admin');
CREATE POLICY "farms_delete_admin"          ON public.farms FOR DELETE TO authenticated USING (fn_my_farm_role(id) = 'admin');

-- invite_codes
CREATE POLICY "invite_codes_select_admin_manager" ON public.invite_codes FOR SELECT TO authenticated USING (fn_my_farm_role(farm_id) IN ('admin', 'manager'));
CREATE POLICY "invite_codes_insert_admin"         ON public.invite_codes FOR INSERT TO authenticated WITH CHECK (fn_my_farm_role(farm_id) = 'admin' AND created_by = auth.uid());
CREATE POLICY "invite_codes_update_admin"         ON public.invite_codes FOR UPDATE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin') WITH CHECK (fn_my_farm_role(farm_id) = 'admin');
CREATE POLICY "invite_codes_delete_admin"         ON public.invite_codes FOR DELETE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin');

-- memberships
CREATE POLICY "memberships_select_member"       ON public.memberships FOR SELECT TO authenticated USING (fn_is_farm_member(farm_id));
CREATE POLICY "memberships_insert_self"         ON public.memberships FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "memberships_update_admin"        ON public.memberships FOR UPDATE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin') WITH CHECK (fn_my_farm_role(farm_id) = 'admin');
CREATE POLICY "memberships_delete_admin_or_self" ON public.memberships FOR DELETE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin' OR user_id = auth.uid());

-- zones
CREATE POLICY "zones_select_member"       ON public.zones FOR SELECT TO authenticated USING (fn_is_farm_member(farm_id));
CREATE POLICY "zones_insert_admin_manager" ON public.zones FOR INSERT TO authenticated WITH CHECK (fn_my_farm_role(farm_id) IN ('admin', 'manager') AND created_by = auth.uid());
CREATE POLICY "zones_update_admin_manager" ON public.zones FOR UPDATE TO authenticated USING (fn_my_farm_role(farm_id) IN ('admin', 'manager')) WITH CHECK (fn_my_farm_role(farm_id) IN ('admin', 'manager'));
CREATE POLICY "zones_delete_admin"        ON public.zones FOR DELETE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin');

-- tasks
CREATE POLICY "tasks_select_member"       ON public.tasks FOR SELECT TO authenticated USING (fn_is_farm_member(farm_id));
CREATE POLICY "tasks_insert_admin_manager" ON public.tasks FOR INSERT TO authenticated WITH CHECK (fn_my_farm_role(farm_id) IN ('admin', 'manager') AND created_by = auth.uid());
CREATE POLICY "tasks_update_admin_manager" ON public.tasks FOR UPDATE TO authenticated USING (fn_my_farm_role(farm_id) IN ('admin', 'manager')) WITH CHECK (fn_my_farm_role(farm_id) IN ('admin', 'manager'));
CREATE POLICY "tasks_delete_admin"        ON public.tasks FOR DELETE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin');

-- task_responses
CREATE POLICY "task_responses_select_member"          ON public.task_responses FOR SELECT TO authenticated USING (fn_is_farm_member(farm_id));
CREATE POLICY "task_responses_insert_self"            ON public.task_responses FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND fn_is_farm_member(farm_id));
CREATE POLICY "task_responses_update_self_or_manager" ON public.task_responses FOR UPDATE TO authenticated USING (user_id = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager')) WITH CHECK (user_id = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager'));
CREATE POLICY "task_responses_delete_admin"           ON public.task_responses FOR DELETE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin');

-- attendance
CREATE POLICY "attendance_select_member"        ON public.attendance FOR SELECT TO authenticated USING (fn_is_farm_member(farm_id));
CREATE POLICY "attendance_insert_admin_manager" ON public.attendance FOR INSERT TO authenticated WITH CHECK (fn_my_farm_role(farm_id) IN ('admin', 'manager') AND checked_by = auth.uid());
CREATE POLICY "attendance_update_admin_manager" ON public.attendance FOR UPDATE TO authenticated USING (fn_my_farm_role(farm_id) IN ('admin', 'manager')) WITH CHECK (fn_my_farm_role(farm_id) IN ('admin', 'manager'));
CREATE POLICY "attendance_delete_admin"         ON public.attendance FOR DELETE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin');

-- work_logs
CREATE POLICY "work_logs_select_member"          ON public.work_logs FOR SELECT TO authenticated USING (fn_is_farm_member(farm_id));
CREATE POLICY "work_logs_insert_self"            ON public.work_logs FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND fn_is_farm_member(farm_id));
CREATE POLICY "work_logs_update_self_or_manager" ON public.work_logs FOR UPDATE TO authenticated USING (user_id = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager')) WITH CHECK (user_id = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager'));
CREATE POLICY "work_logs_delete_self_or_admin"   ON public.work_logs FOR DELETE TO authenticated USING (user_id = auth.uid() OR fn_my_farm_role(farm_id) = 'admin');

-- harvest_records
CREATE POLICY "harvest_records_select_member"          ON public.harvest_records FOR SELECT TO authenticated USING (fn_is_farm_member(farm_id));
CREATE POLICY "harvest_records_insert_member"          ON public.harvest_records FOR INSERT TO authenticated WITH CHECK (recorded_by = auth.uid() AND fn_is_farm_member(farm_id));
CREATE POLICY "harvest_records_update_self_or_manager" ON public.harvest_records FOR UPDATE TO authenticated USING (recorded_by = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager')) WITH CHECK (recorded_by = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager'));
CREATE POLICY "harvest_records_delete_admin"           ON public.harvest_records FOR DELETE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin');

-- nutrient_records
CREATE POLICY "nutrient_records_select_member"          ON public.nutrient_records FOR SELECT TO authenticated USING (fn_is_farm_member(farm_id));
CREATE POLICY "nutrient_records_insert_member"          ON public.nutrient_records FOR INSERT TO authenticated WITH CHECK (recorded_by = auth.uid() AND fn_is_farm_member(farm_id));
CREATE POLICY "nutrient_records_update_self_or_manager" ON public.nutrient_records FOR UPDATE TO authenticated USING (recorded_by = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager')) WITH CHECK (recorded_by = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager'));
CREATE POLICY "nutrient_records_delete_admin"           ON public.nutrient_records FOR DELETE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin');

-- growth_records
CREATE POLICY "growth_records_select_member"          ON public.growth_records FOR SELECT TO authenticated USING (fn_is_farm_member(farm_id));
CREATE POLICY "growth_records_insert_member"          ON public.growth_records FOR INSERT TO authenticated WITH CHECK (recorded_by = auth.uid() AND fn_is_farm_member(farm_id));
CREATE POLICY "growth_records_update_self_or_manager" ON public.growth_records FOR UPDATE TO authenticated USING (recorded_by = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager')) WITH CHECK (recorded_by = auth.uid() OR fn_my_farm_role(farm_id) IN ('admin', 'manager'));
CREATE POLICY "growth_records_delete_admin"           ON public.growth_records FOR DELETE TO authenticated USING (fn_my_farm_role(farm_id) = 'admin');

-- anonymous_posts (비로그인 허용)
CREATE POLICY "anon_posts_select_all" ON public.anonymous_posts FOR SELECT USING (true);
CREATE POLICY "anon_posts_insert_all" ON public.anonymous_posts FOR INSERT WITH CHECK (char_length(content) BETWEEN 1 AND 500);
