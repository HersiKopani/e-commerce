-- Sample data. The ids are 1, 2, 3 ... in the order of the rows.

INSERT INTO categories (name) VALUES
  ('Laptops'), ('Phones'), ('Accessories'), ('Books');

INSERT INTO products (category_id, sku, name, description, price, stock) VALUES
  (1, 'LAP-001', 'UltraBook 14',         '14 inch, 16 GB RAM, 512 GB SSD', 899.00, 12),
  (1, 'LAP-002', 'Gaming Laptop 16',     '16 inch, 32 GB RAM, 1 TB SSD',  1499.90,  5),
  (2, 'PHO-001', 'Phone X',              '6.1 inch, 128 GB',               649.00, 30),
  (2, 'PHO-002', 'Phone Mini',           '5.4 inch, 64 GB',                399.00,  0),
  (3, 'ACC-001', 'Wireless Mouse',       'Bluetooth, silent clicks',        24.90, 80),
  (3, 'ACC-002', 'USB-C Cable',          '2 m, 100 W',                       9.90, 200),
  (3, 'ACC-003', 'Mechanical Keyboard',  'US layout, brown switches',       79.00, 25),
  (4, 'BOO-001', 'Learning JavaScript',  'Paperback',                       35.50, 15);

INSERT INTO customers (name, email) VALUES
  ('Ana Hoxha', 'ana@example.com'),
  ('Ben Kola',  'ben@example.com'),
  ('Era Leka',  'era@example.com');

INSERT INTO orders (customer_id, status) VALUES
  (1, 'paid'), (1, 'pending'), (2, 'shipped');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 1, 899.00),
  (1, 5, 1,  24.90),
  (2, 6, 3,   9.90),
  (3, 3, 1, 649.00);
