-- OMS System: Seed Data
-- ================================
-- Seeds test users for LOCAL and PREVIEW environments only.
-- NEVER run this in production.
--
-- Test Users:
--   admin@cayena.com / 123456 (Admin)
--   analyst@cayena.com / 123456 (Analyst)
--   viewer@cayena.com / 123456 (Viewer)
--
-- ⚠️ IMPORTANT: Password Hashing
-- Use crypt('password', gen_salt('bf')) for password hashing.
-- Do NOT use other hashing methods - Supabase Auth expects bcrypt.
--
-- ⚠️ CRITICAL: Required auth.users columns
-- You MUST include ALL of these columns when seeding auth.users.

DO $$
DECLARE
  admin_id UUID;
  analyst_id UUID;
  viewer_id UUID;
BEGIN
  -- =====================================================
  -- ADMIN USER
  -- =====================================================
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@cayena.com') THEN
    admin_id := gen_random_uuid();
    
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
    ) VALUES (
      admin_id,
      '00000000-0000-0000-0000-000000000000',
      'admin@cayena.com',
      crypt('123456', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"display_name":"Maria Silva","role":"admin"}',
      'authenticated',
      'authenticated',
      '', '', '', ''
    );

    INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
    VALUES (
      gen_random_uuid(),
      admin_id,
      jsonb_build_object('sub', admin_id::text, 'email', 'admin@cayena.com', 'email_verified', true, 'phone_verified', false),
      'email',
      admin_id::text,
      NOW(), NOW(), NOW()
    );

    -- Update profile created by trigger with full info
    UPDATE public.user_profiles 
    SET 
      display_name = 'Maria Silva',
      phone = '(11) 99999-1111',
      role = 'admin',
      status = 'active'
    WHERE id = admin_id;
    
    RAISE NOTICE '✅ Admin user created: admin@cayena.com / 123456';
  ELSE
    SELECT id INTO admin_id FROM auth.users WHERE email = 'admin@cayena.com';
    RAISE NOTICE 'ℹ️ Admin user already exists (id: %)', admin_id;
  END IF;

  -- =====================================================
  -- ANALYST USER
  -- =====================================================
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'analyst@cayena.com') THEN
    analyst_id := gen_random_uuid();
    
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
    ) VALUES (
      analyst_id,
      '00000000-0000-0000-0000-000000000000',
      'analyst@cayena.com',
      crypt('123456', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"display_name":"João Santos","role":"analyst"}',
      'authenticated',
      'authenticated',
      '', '', '', ''
    );

    INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
    VALUES (
      gen_random_uuid(),
      analyst_id,
      jsonb_build_object('sub', analyst_id::text, 'email', 'analyst@cayena.com', 'email_verified', true, 'phone_verified', false),
      'email',
      analyst_id::text,
      NOW(), NOW(), NOW()
    );

    -- Update profile created by trigger with full info
    UPDATE public.user_profiles 
    SET 
      display_name = 'João Santos',
      phone = '(11) 99999-2222',
      role = 'analyst',
      status = 'active',
      created_by = admin_id
    WHERE id = analyst_id;
    
    RAISE NOTICE '✅ Analyst user created: analyst@cayena.com / 123456';
  ELSE
    SELECT id INTO analyst_id FROM auth.users WHERE email = 'analyst@cayena.com';
    RAISE NOTICE 'ℹ️ Analyst user already exists (id: %)', analyst_id;
  END IF;

  -- =====================================================
  -- VIEWER USER
  -- =====================================================
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'viewer@cayena.com') THEN
    viewer_id := gen_random_uuid();
    
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
    ) VALUES (
      viewer_id,
      '00000000-0000-0000-0000-000000000000',
      'viewer@cayena.com',
      crypt('123456', gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"display_name":"Ana Costa","role":"viewer"}',
      'authenticated',
      'authenticated',
      '', '', '', ''
    );

    INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
    VALUES (
      gen_random_uuid(),
      viewer_id,
      jsonb_build_object('sub', viewer_id::text, 'email', 'viewer@cayena.com', 'email_verified', true, 'phone_verified', false),
      'email',
      viewer_id::text,
      NOW(), NOW(), NOW()
    );

    -- Update profile created by trigger with full info
    UPDATE public.user_profiles 
    SET 
      display_name = 'Ana Costa',
      phone = '(11) 99999-3333',
      role = 'viewer',
      status = 'active',
      created_by = admin_id
    WHERE id = viewer_id;
    
    RAISE NOTICE '✅ Viewer user created: viewer@cayena.com / 123456';
  ELSE
    SELECT id INTO viewer_id FROM auth.users WHERE email = 'viewer@cayena.com';
    RAISE NOTICE 'ℹ️ Viewer user already exists (id: %)', viewer_id;
  END IF;

  -- =====================================================
  -- ADDITIONAL USERS FOR TESTING
  -- =====================================================
  
  -- Inactive user for testing status filters
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'pedro.oliveira@cayena.com') THEN
    DECLARE
      inactive_id UUID := gen_random_uuid();
    BEGIN
      INSERT INTO auth.users (
        id, instance_id, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
        aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
      ) VALUES (
        inactive_id,
        '00000000-0000-0000-0000-000000000000',
        'pedro.oliveira@cayena.com',
        crypt('123456', gen_salt('bf')),
        NOW(), NOW(), NOW(),
        '{"provider":"email","providers":["email"]}',
        '{"display_name":"Pedro Oliveira","role":"viewer"}',
        'authenticated',
        'authenticated',
        '', '', '', ''
      );

      INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
      VALUES (
        gen_random_uuid(),
        inactive_id,
        jsonb_build_object('sub', inactive_id::text, 'email', 'pedro.oliveira@cayena.com', 'email_verified', true, 'phone_verified', false),
        'email',
        inactive_id::text,
        NOW(), NOW(), NOW()
      );

      UPDATE public.user_profiles 
      SET 
        display_name = 'Pedro Oliveira',
        phone = '(11) 99999-4444',
        role = 'viewer',
        status = 'inactive',
        created_by = admin_id
      WHERE id = inactive_id;
      
      RAISE NOTICE '✅ Inactive user created: pedro.oliveira@cayena.com / 123456';
    END;
  END IF;

  -- Pending user for testing status filters
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'carla.mendes@cayena.com') THEN
    DECLARE
      pending_id UUID := gen_random_uuid();
    BEGIN
      INSERT INTO auth.users (
        id, instance_id, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
        aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
      ) VALUES (
        pending_id,
        '00000000-0000-0000-0000-000000000000',
        'carla.mendes@cayena.com',
        crypt('123456', gen_salt('bf')),
        NOW(), NOW(), NOW(),
        '{"provider":"email","providers":["email"]}',
        '{"display_name":"Carla Mendes","role":"analyst"}',
        'authenticated',
        'authenticated',
        '', '', '', ''
      );

      INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
      VALUES (
        gen_random_uuid(),
        pending_id,
        jsonb_build_object('sub', pending_id::text, 'email', 'carla.mendes@cayena.com', 'email_verified', true, 'phone_verified', false),
        'email',
        pending_id::text,
        NOW(), NOW(), NOW()
      );

      UPDATE public.user_profiles 
      SET 
        display_name = 'Carla Mendes',
        phone = '(11) 99999-5555',
        role = 'analyst',
        status = 'pending',
        created_by = analyst_id
      WHERE id = pending_id;
      
      RAISE NOTICE '✅ Pending user created: carla.mendes@cayena.com / 123456';
    END;
  END IF;

END $$;

-- =====================================================
-- MILESTONE B: CLIENTS SEED DATA
-- =====================================================

DO $$
DECLARE
  admin_id UUID;
BEGIN
  -- Get admin ID for created_by
  SELECT id INTO admin_id FROM auth.users WHERE email = 'admin@cayena.com';

  -- Seed clients
  INSERT INTO public.clients (corporate_name, trade_name, cnpj, email, phone, address, city, state, status, created_by)
  VALUES
    ('Restaurante Sabor & Arte Ltda', 'Restaurante Sabor & Arte', '12.345.678/0001-90', 'contato@saborarte.com.br', '(11) 99999-1234', 'Rua das Flores, 123', 'São Paulo', 'SP', 'active', admin_id),
    ('Padaria Central Eireli', 'Padaria Central', '23.456.789/0001-01', 'compras@padariacentral.com.br', '(11) 98888-5678', 'Av. Brasil, 456', 'São Paulo', 'SP', 'active', admin_id),
    ('Bar do João ME', 'Bar do João', '34.567.890/0001-12', 'joao@bardojoao.com.br', '(11) 97777-9012', 'Rua Augusta, 789', 'São Paulo', 'SP', 'active', admin_id),
    ('Lanchonete Express Ltda', 'Lanchonete Express', '45.678.901/0001-23', 'contato@expresslanches.com.br', '(11) 96666-3456', 'Rua Vergueiro, 321', 'São Paulo', 'SP', 'inactive', admin_id),
    ('Café Aroma Gourmet Ltda', 'Café Aroma', '56.789.012/0001-34', 'pedidos@cafearoma.com.br', '(11) 95555-7890', 'Av. Paulista, 1000', 'São Paulo', 'SP', 'active', admin_id),
    ('Pizzaria Napoli SA', 'Pizzaria Napoli', '67.890.123/0001-45', 'suprimentos@napoli.com.br', '(11) 94444-1234', 'Rua Oscar Freire, 567', 'São Paulo', 'SP', 'active', admin_id)
  ON CONFLICT (cnpj) DO NOTHING;

  RAISE NOTICE '✅ Clients seeded: 6 sample clients';
END $$;

-- =====================================================
-- MILESTONE C: SELLERS SEED DATA
-- =====================================================

DO $$
DECLARE
  admin_id UUID;
  seller1_id UUID;
  seller2_id UUID;
  seller3_id UUID;
  seller4_id UUID;
BEGIN
  SELECT id INTO admin_id FROM auth.users WHERE email = 'admin@cayena.com';

  -- Seed sellers
  INSERT INTO public.sellers (corporate_name, trade_name, cnpj, email, phone, address, city, state, status, rating, created_by)
  VALUES
    ('Distribuidora ABC Ltda', 'Distribuidora ABC', '11.111.111/0001-11', 'contato@distribuidoraabc.com.br', '(11) 3333-1111', 'Rua Comercial, 100', 'São Paulo', 'SP', 'active', 4.5, admin_id),
    ('Fornecedor XYZ Eireli', 'Fornecedor XYZ', '22.222.222/0001-22', 'vendas@fornecedorxyz.com.br', '(11) 3333-2222', 'Av. Industrial, 200', 'São Paulo', 'SP', 'active', 4.8, admin_id),
    ('Bebidas Premium Ltda', 'Bebidas Premium', '33.333.333/0001-33', 'pedidos@bebidaspremium.com.br', '(11) 3333-3333', 'Rua das Bebidas, 300', 'São Paulo', 'SP', 'active', 4.2, admin_id),
    ('Fazenda Verde ME', 'Fazenda Verde', '44.444.444/0001-44', 'contato@fazendaverde.com.br', '(11) 3333-4444', 'Rodovia Rural, km 10', 'Campinas', 'SP', 'pending', 0.0, admin_id)
  ON CONFLICT (cnpj) DO NOTHING;

  -- Get seller IDs
  SELECT id INTO seller1_id FROM public.sellers WHERE cnpj = '11.111.111/0001-11' LIMIT 1;
  SELECT id INTO seller2_id FROM public.sellers WHERE cnpj = '22.222.222/0001-22' LIMIT 1;
  SELECT id INTO seller3_id FROM public.sellers WHERE cnpj = '33.333.333/0001-33' LIMIT 1;
  SELECT id INTO seller4_id FROM public.sellers WHERE cnpj = '44.444.444/0001-44' LIMIT 1;

  RAISE NOTICE '✅ Sellers seeded: 4 sample sellers';
END $$;

-- =====================================================
-- MILESTONE D: PRODUCTS SEED DATA
-- =====================================================

DO $$
DECLARE
  admin_id UUID;
  seller1_id UUID;
  seller2_id UUID;
  seller3_id UUID;
BEGIN
  SELECT id INTO admin_id FROM auth.users WHERE email = 'admin@cayena.com';
  SELECT id INTO seller1_id FROM public.sellers WHERE cnpj = '11.111.111/0001-11' LIMIT 1;
  SELECT id INTO seller2_id FROM public.sellers WHERE cnpj = '22.222.222/0001-22' LIMIT 1;
  SELECT id INTO seller3_id FROM public.sellers WHERE cnpj = '33.333.333/0001-33' LIMIT 1;

  -- Seed products
  INSERT INTO public.products (name, sku, category, seller_id, price, unit, stock, status, description, created_by)
  VALUES
    ('Refrigerante Guaraná Antarctica 2L', 'BEB-001', 'Bebidas', seller1_id, 6.99, 'unidade', 450, 'active', 'Refrigerante Guaraná Antarctica Pet 2 Litros', admin_id),
    ('Cerveja Brahma 350ml', 'BEB-002', 'Bebidas', seller3_id, 3.50, 'lata', 1200, 'active', 'Cerveja Brahma Pilsen Lata 350ml', admin_id),
    ('Arroz Tipo 1 5kg', 'MER-001', 'Mercearia', seller1_id, 24.90, 'pacote', 280, 'active', 'Arroz Branco Tipo 1 Agulhinha 5kg', admin_id),
    ('Feijão Carioca 1kg', 'MER-002', 'Mercearia', seller2_id, 8.90, 'pacote', 0, 'out_of_stock', 'Feijão Carioca Tipo 1 1kg', admin_id),
    ('Picanha Bovina 1kg', 'CAR-001', 'Carnes', seller2_id, 89.90, 'kg', 45, 'active', 'Picanha Bovina Premium Resfriada', admin_id),
    ('Alface Americana', 'HOR-001', 'Hortifruti', seller2_id, 4.50, 'unidade', 80, 'active', 'Alface Americana Fresca', admin_id),
    ('Queijo Mussarela 500g', 'LAT-001', 'Laticínios', seller1_id, 18.50, 'pacote', 120, 'active', 'Queijo Mussarela Fatiado 500g', admin_id),
    ('Leite Integral 1L', 'LAT-002', 'Laticínios', seller1_id, 5.90, 'caixa', 300, 'active', 'Leite Integral Longa Vida 1 Litro', admin_id)
  ON CONFLICT (sku) DO NOTHING;

  RAISE NOTICE '✅ Products seeded: 8 sample products';
END $$;

-- =====================================================
-- MILESTONE E: ORDERS SEED DATA
-- =====================================================

DO $$
DECLARE
  admin_id UUID;
  analyst_id UUID;
  client1_id UUID;
  client2_id UUID;
  client3_id UUID;
  seller1_id UUID;
  seller2_id UUID;
  seller3_id UUID;
  product1_id UUID;
  product2_id UUID;
  product3_id UUID;
  product4_id UUID;
  order1_id UUID;
  order2_id UUID;
  order3_id UUID;
  order4_id UUID;
BEGIN
  SELECT id INTO admin_id FROM auth.users WHERE email = 'admin@cayena.com' LIMIT 1;
  SELECT id INTO analyst_id FROM auth.users WHERE email = 'analyst@cayena.com' LIMIT 1;
  
  SELECT id INTO client1_id FROM public.clients WHERE cnpj = '12.345.678/0001-90' LIMIT 1;
  SELECT id INTO client2_id FROM public.clients WHERE cnpj = '23.456.789/0001-01' LIMIT 1;
  SELECT id INTO client3_id FROM public.clients WHERE cnpj = '34.567.890/0001-12' LIMIT 1;
  
  SELECT id INTO seller1_id FROM public.sellers WHERE cnpj = '11.111.111/0001-11' LIMIT 1;
  SELECT id INTO seller2_id FROM public.sellers WHERE cnpj = '22.222.222/0001-22' LIMIT 1;
  SELECT id INTO seller3_id FROM public.sellers WHERE cnpj = '33.333.333/0001-33' LIMIT 1;
  
  SELECT id INTO product1_id FROM public.products WHERE sku = 'BEB-001' LIMIT 1;
  SELECT id INTO product2_id FROM public.products WHERE sku = 'MER-001' LIMIT 1;
  SELECT id INTO product3_id FROM public.products WHERE sku = 'CAR-001' LIMIT 1;
  SELECT id INTO product4_id FROM public.products WHERE sku = 'BEB-002' LIMIT 1;

  -- Order 1: Not started
  INSERT INTO public.orders (code, client_id, seller_id, analyst_id, status, total_value, delivery_address, delivery_date, notes, created_by)
  VALUES ('PED-0001', client1_id, seller1_id, analyst_id, 'not_started', 31.89, 'Rua das Flores, 123 - Centro, São Paulo - SP', CURRENT_DATE + INTERVAL '2 days', 'Cliente solicitou entrega após às 14h', admin_id)
  RETURNING id INTO order1_id;

  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES
    (order1_id, product1_id, 2, 6.99, 13.98),
    (order1_id, product2_id, 1, 24.90, 24.90);

  -- Order 2: In progress
  INSERT INTO public.orders (code, client_id, seller_id, analyst_id, status, total_value, delivery_address, delivery_date, notes, created_by)
  VALUES ('PED-0002', client2_id, seller2_id, analyst_id, 'in_progress', 98.80, 'Av. Brasil, 456 - Vila Nova, São Paulo - SP', CURRENT_DATE + INTERVAL '1 day', NULL, admin_id)
  RETURNING id INTO order2_id;

  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES
    (order2_id, product3_id, 1, 89.90, 89.90),
    (order2_id, product4_id, 2, 3.50, 7.00);

  -- Order 3: Confirmed
  INSERT INTO public.orders (code, client_id, seller_id, analyst_id, status, total_value, delivery_address, delivery_date, notes, created_by)
  VALUES ('PED-0003', client3_id, seller3_id, analyst_id, 'confirmed', 14.00, 'Rua Augusta, 789 - Consolação, São Paulo - SP', CURRENT_DATE, 'Entrega urgente', admin_id)
  RETURNING id INTO order3_id;

  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES
    (order3_id, product4_id, 4, 3.50, 14.00);

  -- Order 4: In delivery
  INSERT INTO public.orders (code, client_id, seller_id, analyst_id, status, total_value, delivery_address, delivery_date, notes, created_by)
  VALUES ('PED-0004', client1_id, seller1_id, analyst_id, 'in_delivery', 43.40, 'Rua das Flores, 123 - Centro, São Paulo - SP', CURRENT_DATE, NULL, admin_id)
  RETURNING id INTO order4_id;

  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES
    (order4_id, product1_id, 3, 6.99, 20.97),
    (order4_id, product2_id, 1, 24.90, 24.90);

  RAISE NOTICE '✅ Orders seeded: 4 sample orders';
END $$;
