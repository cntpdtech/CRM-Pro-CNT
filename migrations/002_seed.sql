-- Seed data for CNT Label System

-- 1. Admin user (password được cấu hình từ script seed)
INSERT INTO users (name, username, password_hash, role) VALUES
('Admin CNT', 'admin', '$2a$10$8K1p/a0dL3LzaLxvhXHmyOtzL.U7TfJqKqpEqYqKqYqKqYqKqYqKq', 'admin');
-- Note: Hash above is placeholder, will be generated properly in seed script

-- 2. VIP Customer
INSERT INTO customers (name, code, note) VALUES
('Đối tác VIP', 'VIP001', 'Khách hàng chính - đơn tem nhãn');

-- 3. Common paper sizes
INSERT INTO paper_sizes (name, width_mm, height_mm, is_common) VALUES
('32x35', 320, 350, true),
('32x45', 320, 450, true),
('32x48', 320, 480, true);
