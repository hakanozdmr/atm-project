-- Default Admin user (password: admin123 - BCrypt hashed)
-- This runs after JPA creates the schema
INSERT INTO users (dtype, id, username, email, password, first_name, last_name, phone_number,
                   role, login_attempts, is_blocked, created_at, updated_at)
VALUES ('Admin', 1, 'admin', 'admin@atm.com',
        '$2a$12$Db5Scz9doKEp5Ra0RCaEVeqddfqQ5t4aDhDTaPL.I5Sa5DvhusWM.',
        'Bank', 'Admin', '05001234567',
        'ADMIN', 0, false, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
