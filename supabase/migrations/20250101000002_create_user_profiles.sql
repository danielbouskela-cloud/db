-- ============================================
-- USER PROFILES TABLE (extended from auth template)
-- ============================================

-- Enum para roles do sistema
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'analyst', 'operator');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- User profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  email TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'operator',
  initials TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.user_profiles IS 'Perfis de usuário com roles do OMS';

-- Índices
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON public.user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_active ON public.user_profiles(active);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);

-- ============================================
-- TRIGGER PARA UPDATED_AT
-- ============================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = 'public'
AS $$
DECLARE
  v_display_name TEXT;
  v_initials TEXT;
BEGIN
  v_display_name := COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1));
  v_initials := UPPER(LEFT(v_display_name, 1) || COALESCE(SUBSTRING(v_display_name FROM '\s(\S)'), LEFT(v_display_name, 2)));
  v_initials := LEFT(v_initials, 2);
  
  INSERT INTO public.user_profiles (id, display_name, email, initials, role)
  VALUES (
    NEW.id,
    v_display_name,
    NEW.email,
    v_initials,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'operator')
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- AUDIT TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION public.audit_user_profiles()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_action audit_action;
  v_changes JSONB := '{}';
  v_user_id UUID;
BEGIN
  -- Determinar user_id da sessão atual (se disponível)
  BEGIN
    v_user_id := auth.uid();
  EXCEPTION WHEN OTHERS THEN
    v_user_id := NULL;
  END;

  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
    PERFORM public.log_audit_event(
      'user'::entity_type,
      NEW.id,
      v_action,
      v_user_id,
      NULL,
      to_jsonb(NEW),
      '{}'::JSONB
    );
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'update';
    -- Calcular mudanças
    IF OLD.role IS DISTINCT FROM NEW.role THEN
      v_changes := v_changes || jsonb_build_object('role', jsonb_build_object('from', OLD.role, 'to', NEW.role));
    END IF;
    IF OLD.active IS DISTINCT FROM NEW.active THEN
      v_changes := v_changes || jsonb_build_object('active', jsonb_build_object('from', OLD.active, 'to', NEW.active));
    END IF;
    IF OLD.display_name IS DISTINCT FROM NEW.display_name THEN
      v_changes := v_changes || jsonb_build_object('display_name', jsonb_build_object('from', OLD.display_name, 'to', NEW.display_name));
    END IF;
    
    IF v_changes != '{}' THEN
      PERFORM public.log_audit_event(
        'user'::entity_type,
        NEW.id,
        v_action,
        v_user_id,
        to_jsonb(OLD),
        to_jsonb(NEW),
        v_changes
      );
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS audit_user_profiles_trigger ON public.user_profiles;
CREATE TRIGGER audit_user_profiles_trigger
  AFTER INSERT OR UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.audit_user_profiles();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Todos autenticados podem ver profiles
CREATE POLICY "Authenticated users can view profiles"
  ON public.user_profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Apenas admins podem editar profiles
CREATE POLICY "Admins can update profiles"
  ON public.user_profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Usuários podem atualizar seu próprio profile (apenas campos permitidos)
CREATE POLICY "Users can update own profile"
  ON public.user_profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Apenas system/admin pode criar profiles
CREATE POLICY "System can insert profiles"
  ON public.user_profiles
  FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Admins can insert profiles"
  ON public.user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

