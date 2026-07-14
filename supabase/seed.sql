-- ============================================
-- OMS SEED DATA
-- ============================================
-- This file creates test data for local development and preview branches.
-- NEVER run this in production!

-- ============================================
-- ADMIN USER
-- ============================================
-- Creates an admin user for testing.
-- Email: admin@oms.com
-- Password: 123456

DO $$
DECLARE
  admin_id UUID;
BEGIN
  -- Check if user already exists
  SELECT id INTO admin_id FROM auth.users WHERE email = 'admin@oms.com';
  
  IF admin_id IS NULL THEN
    -- Generate new UUID
    admin_id := gen_random_uuid();
    
    -- Create auth user
    INSERT INTO auth.users (
      id,
      instance_id,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_user_meta_data,
      raw_app_meta_data,
      aud,
      role,
      created_at,
      updated_at,
      confirmation_token,
      recovery_token,
      email_change_token_new,
      email_change
    ) VALUES (
      admin_id,
      '00000000-0000-0000-0000-000000000000',
      'admin@oms.com',
      crypt('123456', gen_salt('bf')),
      NOW(),
      '{"display_name": "Admin Master", "role": "admin"}'::jsonb,
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      'authenticated',
      'authenticated',
      NOW(),
      NOW(),
      '',
      '',
      '',
      ''
    );
    
    -- Create identity for the user
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      admin_id,
      jsonb_build_object('sub', admin_id::text, 'email', 'admin@oms.com', 'email_verified', true, 'phone_verified', false),
      'email',
      admin_id::text,
      NOW(),
      NOW(),
      NOW()
    );
    
    -- Create admin profile (trigger might not run during seed)
    INSERT INTO public.user_profiles (id, display_name, role)
    VALUES (admin_id, 'Admin Master', 'admin')
    ON CONFLICT (id) DO UPDATE SET role = 'admin';
    
    RAISE NOTICE 'Created admin user: admin@oms.com / 123456';
  ELSE
    -- Ensure existing user is admin
    UPDATE public.user_profiles SET role = 'admin' WHERE id = admin_id;
    RAISE NOTICE 'Admin user already exists';
  END IF;
END $$;

-- ============================================
-- ANALYST USER (for testing non-admin access)
-- ============================================
-- Email: analyst@oms.com
-- Password: 123456

DO $$
DECLARE
  analyst_id UUID;
BEGIN
  SELECT id INTO analyst_id FROM auth.users WHERE email = 'analyst@oms.com';
  
  IF analyst_id IS NULL THEN
    analyst_id := gen_random_uuid();
    
    INSERT INTO auth.users (
      id,
      instance_id,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_user_meta_data,
      raw_app_meta_data,
      aud,
      role,
      created_at,
      updated_at,
      confirmation_token,
      recovery_token,
      email_change_token_new,
      email_change
    ) VALUES (
      analyst_id,
      '00000000-0000-0000-0000-000000000000',
      'analyst@oms.com',
      crypt('123456', gen_salt('bf')),
      NOW(),
      '{"display_name": "Ana Santos", "role": "analyst"}'::jsonb,
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      'authenticated',
      'authenticated',
      NOW(),
      NOW(),
      '',
      '',
      '',
      ''
    );
    
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      analyst_id,
      jsonb_build_object('sub', analyst_id::text, 'email', 'analyst@oms.com', 'email_verified', true, 'phone_verified', false),
      'email',
      analyst_id::text,
      NOW(),
      NOW(),
      NOW()
    );
    
    INSERT INTO public.user_profiles (id, display_name, role)
    VALUES (analyst_id, 'Ana Santos', 'analyst')
    ON CONFLICT (id) DO UPDATE SET role = 'analyst';
    
    RAISE NOTICE 'Created analyst user: analyst@oms.com / 123456';
  ELSE
    RAISE NOTICE 'Analyst user already exists';
  END IF;
END $$;

-- ============================================
-- SELLERS
-- ============================================

DO $$
BEGIN
  INSERT INTO public.sellers (name, cnpj, email, phone) VALUES
    ('Distribuidora Alimentos SA', '55.666.777/0001-88', 'vendas@distribuidora.com.br', '(11) 3333-0001'),
    ('Atacado Central LTDA', '22.333.444/0001-55', 'comercial@atacadocentral.com.br', '(11) 3333-0002'),
    ('Fornecedora Premium', '11.222.333/0001-44', 'contato@premium.com.br', '(11) 3333-0003')
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Created sample sellers';
END $$;

-- ============================================
-- PRODUCTS
-- ============================================

DO $$
BEGIN
  INSERT INTO public.products (name, sku, price, quantity, category) VALUES
    ('Arroz Tipo 1 5kg', 'ARR-001', 24.90, 150, 'Grãos'),
    ('Feijão Carioca 1kg', 'FEJ-001', 8.50, 200, 'Grãos'),
    ('Óleo de Soja 900ml', 'OLE-001', 7.90, 80, 'Óleos'),
    ('Açúcar Refinado 1kg', 'ACU-001', 4.50, 300, 'Açúcares'),
    ('Macarrão Espaguete 500g', 'MAC-001', 3.90, 250, 'Massas'),
    ('Farinha de Trigo 1kg', 'FAR-001', 5.20, 180, 'Farinhas'),
    ('Leite Integral 1L', 'LEI-001', 5.99, 8, 'Laticínios'),
    ('Café Torrado 500g', 'CAF-001', 18.90, 45, 'Bebidas')
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Created sample products';
END $$;

-- ============================================
-- CLIENTS
-- ============================================

DO $$
BEGIN
  INSERT INTO public.clients (name, cnpj, email, phone, address) VALUES
    ('Restaurante Sabor & Arte', '12.345.678/0001-90', 'contato@saborarte.com.br', '(11) 99999-0001', 'Rua das Flores, 123 - São Paulo, SP'),
    ('Padaria Pão Dourado', '98.765.432/0001-10', 'contato@paodourado.com.br', '(11) 99999-0002', 'Av. Brasil, 456 - São Paulo, SP'),
    ('Lanchonete Express', '11.222.333/0001-44', 'contato@lanchonete.com.br', '(11) 99999-0003', 'Rua Augusta, 789 - São Paulo, SP'),
    ('Hotel Estrela', '33.444.555/0001-66', 'compras@hotelestrela.com.br', '(11) 99999-0004', 'Av. Paulista, 1000 - São Paulo, SP')
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Created sample clients';
END $$;

-- ============================================
-- ORDERS
-- ============================================

DO $$
DECLARE
  client1_id UUID;
  client2_id UUID;
  client3_id UUID;
  seller1_id UUID;
  seller2_id UUID;
  product1_id UUID;
  product2_id UUID;
  product3_id UUID;
  product4_id UUID;
  admin_id UUID;
  analyst_id UUID;
  order1_id UUID;
  order2_id UUID;
  order3_id UUID;
  order4_id UUID;
  order5_id UUID;
BEGIN
  -- Get IDs from seeded data
  SELECT id INTO client1_id FROM public.clients WHERE cnpj = '12.345.678/0001-90';
  SELECT id INTO client2_id FROM public.clients WHERE cnpj = '98.765.432/0001-10';
  SELECT id INTO client3_id FROM public.clients WHERE cnpj = '11.222.333/0001-44';
  SELECT id INTO seller1_id FROM public.sellers WHERE cnpj = '55.666.777/0001-88';
  SELECT id INTO seller2_id FROM public.sellers WHERE cnpj = '22.333.444/0001-55';
  SELECT id INTO product1_id FROM public.products WHERE sku = 'ARR-001';
  SELECT id INTO product2_id FROM public.products WHERE sku = 'FEJ-001';
  SELECT id INTO product3_id FROM public.products WHERE sku = 'OLE-001';
  SELECT id INTO product4_id FROM public.products WHERE sku = 'ACU-001';
  SELECT id INTO admin_id FROM public.user_profiles WHERE role = 'admin' LIMIT 1;
  SELECT id INTO analyst_id FROM public.user_profiles WHERE role = 'analyst' LIMIT 1;
  
  -- Order 1: Not started
  INSERT INTO public.orders (client_id, seller_id, operator_id, status, delivery_date, code)
  VALUES (client1_id, seller1_id, admin_id, 'not_started', CURRENT_DATE + 5, '')
  RETURNING id INTO order1_id;
  
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES 
    (order1_id, product1_id, 10, 24.90, 249.00),
    (order1_id, product2_id, 20, 8.50, 170.00);

  -- Order 2: In progress
  INSERT INTO public.orders (client_id, seller_id, operator_id, status, delivery_date, code)
  VALUES (client2_id, seller1_id, admin_id, 'in_progress', CURRENT_DATE + 3, '')
  RETURNING id INTO order2_id;
  
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES 
    (order2_id, product3_id, 15, 7.90, 118.50),
    (order2_id, product4_id, 30, 4.50, 135.00);

  -- Order 3: Confirmed by seller
  INSERT INTO public.orders (client_id, seller_id, operator_id, status, delivery_date, code)
  VALUES (client3_id, seller2_id, COALESCE(analyst_id, admin_id), 'confirmed_by_seller', CURRENT_DATE + 2, '')
  RETURNING id INTO order3_id;
  
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES 
    (order3_id, product1_id, 5, 24.90, 124.50);

  -- Order 4: In delivery
  INSERT INTO public.orders (client_id, seller_id, operator_id, status, delivery_date, code)
  VALUES (client1_id, seller2_id, admin_id, 'in_delivery', CURRENT_DATE + 1, '')
  RETURNING id INTO order4_id;
  
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES 
    (order4_id, product2_id, 50, 8.50, 425.00),
    (order4_id, product3_id, 20, 7.90, 158.00);

  -- Order 5: Delivered
  INSERT INTO public.orders (client_id, seller_id, operator_id, status, delivery_date, code)
  VALUES (client2_id, seller1_id, COALESCE(analyst_id, admin_id), 'delivered', CURRENT_DATE - 1, '')
  RETURNING id INTO order5_id;
  
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total_price)
  VALUES 
    (order5_id, product4_id, 100, 4.50, 450.00);

  RAISE NOTICE 'Created sample orders';
END $$;
