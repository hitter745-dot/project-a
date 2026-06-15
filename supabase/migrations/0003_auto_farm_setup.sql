-- =============================================================================
-- 0003: 첫 로그인 시 농장 + 멤버십 자동 생성
-- =============================================================================
-- 기존 fn_handle_new_auth_user 를 확장:
-- 처음 로그인한 사용자 → 농장 생성 + admin 역할
-- 이후 로그인한 사용자 → 기존 농장에 member 로 자동 합류

CREATE OR REPLACE FUNCTION fn_handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  _farm_id UUID;
BEGIN
  -- public.users 레코드 생성 (Google 프로필 이름/아바타 포함)
  INSERT INTO public.users (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE SET
    name       = EXCLUDED.name,
    avatar_url = EXCLUDED.avatar_url;

  -- 농장이 이미 있는지 확인
  SELECT id INTO _farm_id
  FROM public.farms
  WHERE name = '빨간맛연구소'
  LIMIT 1;

  IF _farm_id IS NULL THEN
    -- 첫 사용자: 농장 생성 + admin 역할
    INSERT INTO public.farms (name, description, location, created_by)
    VALUES ('빨간맛연구소', '학교 온실 방울토마토 경작 동아리', '학교 온실', NEW.id)
    RETURNING id INTO _farm_id;

    INSERT INTO public.memberships (farm_id, user_id, role)
    VALUES (_farm_id, NEW.id, 'admin');
  ELSE
    -- 이후 사용자: member 로 자동 합류
    INSERT INTO public.memberships (farm_id, user_id, role)
    VALUES (_farm_id, NEW.id, 'member')
    ON CONFLICT (farm_id, user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;
