-- Oracle SQL examples for storing online portal orders

-- 1) Insert customer
INSERT INTO customers (full_name, email, phone, address)
VALUES ('Ava Chen', 'ava@example.com', '555-1001', '100 Market Street, San Francisco, CA');

-- 2) Insert order for that customer
INSERT INTO orders (customer_id, order_number, channel, status, total_amount)
VALUES (
  (SELECT customer_id FROM customers WHERE email = 'ava@example.com'),
  'ORD-1001',
  'ONLINE_PORTAL',
  'PENDING',
  880.00
);

-- 3) Insert order items
INSERT INTO order_items (order_id, item_name, quantity, unit_price)
VALUES (
  (SELECT order_id FROM orders WHERE order_number = 'ORD-1001'),
  'Wax & Care',
  2,
  50.00
);

INSERT INTO order_items (order_id, item_name, quantity, unit_price)
VALUES (
  (SELECT order_id FROM orders WHERE order_number = 'ORD-1001'),
  'Luxury Sedan',
  1,
  780.00
);

-- 4) Create invoice
INSERT INTO invoices (order_id, invoice_number, amount_due, payment_status)
VALUES (
  (SELECT order_id FROM orders WHERE order_number = 'ORD-1001'),
  'INV-1001',
  880.00,
  'UNPAID'
);

COMMIT;
