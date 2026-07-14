-- ============================================
-- SEED DATA FOR OMS SYSTEM
-- ============================================
-- Este arquivo é executado após as migrations

-- ============================================
-- AUTH USERS (deve vir primeiro - user_profiles criado via trigger)
-- ============================================

DO $$
DECLARE
  admin_id UUID := 'a1111111-1111-1111-1111-111111111111';
  analyst_id UUID := 'a2222222-2222-2222-2222-222222222222';
  operator_id UUID := 'a3333333-3333-3333-3333-333333333333';
BEGIN
  -- Delete existing test users if any (for idempotency)
  DELETE FROM auth.users WHERE id IN (admin_id, analyst_id, operator_id);

  -- Admin User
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
    '{"display_name":"Admin User","role":"admin"}',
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

  -- Analyst User
  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password, email_confirmed_at,
    created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
    aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    analyst_id,
    '00000000-0000-0000-0000-000000000000',
    'analyst@example.com',
    crypt('123456', gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Analyst User","role":"analyst"}',
    'authenticated',
    'authenticated',
    '', '', '', ''
  );

  INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
  VALUES (
    gen_random_uuid(),
    analyst_id,
    jsonb_build_object('sub', analyst_id::text, 'email', 'analyst@example.com', 'email_verified', true, 'phone_verified', false),
    'email',
    analyst_id::text,
    NOW(), NOW(), NOW()
  );

  -- Operator User
  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password, email_confirmed_at,
    created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
    aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    operator_id,
    '00000000-0000-0000-0000-000000000000',
    'operator@example.com',
    crypt('123456', gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Operator User","role":"operator"}',
    'authenticated',
    'authenticated',
    '', '', '', ''
  );

  INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
  VALUES (
    gen_random_uuid(),
    operator_id,
    jsonb_build_object('sub', operator_id::text, 'email', 'operator@example.com', 'email_verified', true, 'phone_verified', false),
    'email',
    operator_id::text,
    NOW(), NOW(), NOW()
  );
END $$;

-- ============================================
-- SELLERS
-- ============================================

INSERT INTO public.sellers (name, email, phone, cnpj, category, rating) VALUES
  ('Distribuidora Alimentos SA', 'vendas@alimentossa.com.br', '(11) 3333-4444', '11.222.333/0001-44', 'Alimentos Secos', 4.8),
  ('Hortifruti Express', 'comercial@hortifrutiexpress.com.br', '(11) 4444-5555', '22.333.444/0001-55', 'Hortifruti', 4.5),
  ('Laticínios Fazenda Feliz', 'pedidos@fazendafeliz.com.br', '(19) 5555-6666', '33.444.555/0001-66', 'Laticínios', 4.9),
  ('Frigorífico Boi Bom', 'comercial@boibom.com.br', '(11) 6666-7777', '44.555.666/0001-77', 'Carnes', 4.6),
  ('Bebidas Premium', 'vendas@bebidaspremium.com.br', '(21) 7777-8888', '55.666.777/0001-88', 'Bebidas', 4.7)
ON CONFLICT DO NOTHING;

-- ============================================
-- CLIENTS
-- ============================================

INSERT INTO public.clients (name, email, phone, cnpj, address, city, state) VALUES
  ('Restaurante Sabor & Arte', 'contato@saborarte.com.br', '(11) 3456-7890', '12.345.678/0001-90', 'Rua das Flores, 123', 'São Paulo', 'SP'),
  ('Padaria Pão Dourado', 'atendimento@paodourado.com.br', '(11) 2345-6789', '23.456.789/0001-01', 'Av. Brasil, 456', 'São Paulo', 'SP'),
  ('Hotel Grand Palace', 'compras@grandpalace.com.br', '(21) 3456-7891', '34.567.890/0001-12', 'Rua do Mar, 789', 'Rio de Janeiro', 'RJ'),
  ('Cantina Bella Italia', 'pedidos@bellaitalia.com.br', '(11) 4567-8901', '45.678.901/0001-23', 'Rua Itália, 321', 'São Paulo', 'SP'),
  ('Café do Centro', 'contato@cafedocentro.com.br', '(31) 5678-9012', '56.789.012/0001-34', 'Praça Central, 50', 'Belo Horizonte', 'MG')
ON CONFLICT DO NOTHING;

-- ============================================
-- PRODUCTS
-- ============================================

INSERT INTO public.products (name, sku, category, price, unit, stock, seller_id)
SELECT 
  p.name, p.sku, p.category, p.price, p.unit, p.stock, s.id
FROM (VALUES
  ('Arroz Tipo 1 5kg', 'ARR-001', 'Grãos', 24.90, 'pacote', 500, 'Distribuidora Alimentos SA'),
  ('Feijão Carioca 1kg', 'FEI-001', 'Grãos', 8.50, 'pacote', 800, 'Distribuidora Alimentos SA'),
  ('Tomate Italiano kg', 'TOM-001', 'Hortifruti', 12.90, 'kg', 200, 'Hortifruti Express'),
  ('Alface Americana unid', 'ALF-001', 'Hortifruti', 4.50, 'unidade', 150, 'Hortifruti Express'),
  ('Queijo Mussarela kg', 'QUE-001', 'Laticínios', 45.90, 'kg', 100, 'Laticínios Fazenda Feliz'),
  ('Leite Integral 1L', 'LEI-001', 'Laticínios', 5.90, 'unidade', 1000, 'Laticínios Fazenda Feliz'),
  ('Picanha kg', 'PIC-001', 'Carnes', 89.90, 'kg', 50, 'Frigorífico Boi Bom'),
  ('Frango Inteiro kg', 'FRA-001', 'Carnes', 15.90, 'kg', 300, 'Frigorífico Boi Bom'),
  ('Água Mineral 500ml (cx 24)', 'AGU-001', 'Bebidas', 28.90, 'caixa', 400, 'Bebidas Premium'),
  ('Refrigerante Cola 2L', 'REF-001', 'Bebidas', 9.90, 'unidade', 600, 'Bebidas Premium')
) AS p(name, sku, category, price, unit, stock, seller_name)
JOIN public.sellers s ON s.name = p.seller_name
ON CONFLICT DO NOTHING;

-- ============================================
-- ORDERS
-- ============================================

-- Criar alguns pedidos de exemplo
DO $$
DECLARE
  v_client1_id UUID;
  v_client2_id UUID;
  v_client3_id UUID;
  v_seller1_id UUID;
  v_seller2_id UUID;
  v_seller3_id UUID;
  v_order1_id UUID;
  v_order2_id UUID;
  v_order3_id UUID;
  v_order4_id UUID;
  v_product1_id UUID;
  v_product2_id UUID;
  v_product3_id UUID;
  v_product4_id UUID;
BEGIN
  SELECT id INTO v_client1_id FROM public.clients WHERE email = 'contato@saborarte.com.br';
  SELECT id INTO v_client2_id FROM public.clients WHERE email = 'atendimento@paodourado.com.br';
  SELECT id INTO v_client3_id FROM public.clients WHERE email = 'compras@grandpalace.com.br';
  SELECT id INTO v_seller1_id FROM public.sellers WHERE email = 'vendas@alimentossa.com.br';
  SELECT id INTO v_seller2_id FROM public.sellers WHERE email = 'comercial@hortifrutiexpress.com.br';
  SELECT id INTO v_seller3_id FROM public.sellers WHERE email = 'pedidos@fazendafeliz.com.br';
  SELECT id INTO v_product1_id FROM public.products WHERE sku = 'ARR-001';
  SELECT id INTO v_product2_id FROM public.products WHERE sku = 'FEI-001';
  SELECT id INTO v_product3_id FROM public.products WHERE sku = 'TOM-001';
  SELECT id INTO v_product4_id FROM public.products WHERE sku = 'ALF-001';

  IF v_client1_id IS NOT NULL AND v_seller1_id IS NOT NULL THEN
    -- Pedido 1: Entregue
    INSERT INTO public.orders (client_id, seller_id, status, shipping, delivery_date, notes)
    VALUES (v_client1_id, v_seller1_id, 'delivered', 50.00, CURRENT_DATE - 5, 'Entregar pela manhã')
    RETURNING id INTO v_order1_id;
    
    IF v_order1_id IS NOT NULL AND v_product1_id IS NOT NULL THEN
      INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total)
      VALUES 
        (v_order1_id, v_product1_id, 20, 24.90, 498.00),
        (v_order1_id, v_product2_id, 30, 8.50, 255.00);
    END IF;

    -- Pedido 2: Em rota de entrega
    INSERT INTO public.orders (client_id, seller_id, status, shipping, delivery_date)
    VALUES (v_client2_id, v_seller2_id, 'in_delivery', 30.00, CURRENT_DATE + 1)
    RETURNING id INTO v_order2_id;
    
    IF v_order2_id IS NOT NULL AND v_product3_id IS NOT NULL THEN
      INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, total)
      VALUES 
        (v_order2_id, v_product3_id, 15, 12.90, 193.50),
        (v_order2_id, v_product4_id, 20, 4.50, 90.00);
    END IF;

    -- Pedido 3: Confirmado pelo vendedor
    INSERT INTO public.orders (client_id, seller_id, status, shipping, delivery_date, notes)
    VALUES (v_client3_id, v_seller3_id, 'confirmed_by_seller', 80.00, CURRENT_DATE + 2, 'Hotel - usar entrada de serviço')
    RETURNING id INTO v_order3_id;

    -- Pedido 4: Não iniciado
    INSERT INTO public.orders (client_id, seller_id, status, shipping, delivery_date)
    VALUES (v_client1_id, v_seller1_id, 'not_started', 25.00, CURRENT_DATE + 5)
    RETURNING id INTO v_order4_id;
  END IF;
END $$;
