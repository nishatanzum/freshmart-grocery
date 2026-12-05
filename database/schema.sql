CREATE DATABASE IF NOT EXISTS freshmart_db;
USE freshmart_db;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  unit VARCHAR(30) NOT NULL DEFAULT 'piece',
  image_url TEXT,
  stock INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status ENUM('Pending','Confirmed','Delivered','Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO products (name, category, description, price, unit, image_url, stock) VALUES
('Fresh Apples', 'Fruits', 'Crisp and naturally sweet apples.', 220, 'kg', 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=700', 40),
('Bananas', 'Fruits', 'Ripe everyday bananas.', 90, 'dozen', 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=700', 60),
('Fresh Oranges', 'Fruits', 'Juicy seasonal oranges.', 180, 'kg', 'https://images.unsplash.com/photo-1547514701-42782101795e?w=700', 35),
('Tomatoes', 'Vegetables', 'Fresh red tomatoes for daily cooking.', 60, 'kg', 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700', 50),
('Broccoli', 'Vegetables', 'Fresh green broccoli.', 120, 'piece', 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=700', 25),
('Carrots', 'Vegetables', 'Crunchy orange carrots.', 70, 'kg', 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=700', 45),
('Full Cream Milk', 'Dairy', 'Pasteurized full cream milk.', 95, 'liter', 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700', 30),
('Eggs', 'Dairy', 'Farm fresh chicken eggs.', 145, 'dozen', 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=700', 55),
('Cheddar Cheese', 'Dairy', 'Rich and creamy cheddar cheese.', 450, 'pack', 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=700', 18),
('Brown Bread', 'Bakery', 'Soft whole wheat bread.', 85, 'loaf', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700', 22),
('Chicken Breast', 'Meat & Fish', 'Fresh boneless chicken breast.', 380, 'kg', 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=700', 20),
('Rice', 'Pantry', 'Premium everyday rice.', 75, 'kg', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700', 100)
ON DUPLICATE KEY UPDATE name=VALUES(name);
