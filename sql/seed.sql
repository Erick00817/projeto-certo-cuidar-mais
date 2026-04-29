USE cuida_mais;

-- Senha padrão para todos os usuários de exemplo: 123456
INSERT INTO users (full_name, email, phone, password_hash, role)
VALUES
('Maria Helena Souza', 'familia@cuida.com', '(61) 99999-1111', '$2a$10$yABnJ9A6sR3nLuHgVb1TbOy.Vn84mvy2N9XqSdzSEsYcL4QBhYfWa', 'family'),
('Ana Paula Lima', 'cuidadora1@cuida.com', '(61) 98888-2222', '$2a$10$yABnJ9A6sR3nLuHgVb1TbOy.Vn84mvy2N9XqSdzSEsYcL4QBhYfWa', 'caregiver'),
('Roberta Martins', 'cuidadora2@cuida.com', '(61) 97777-3333', '$2a$10$yABnJ9A6sR3nLuHgVb1TbOy.Vn84mvy2N9XqSdzSEsYcL4QBhYfWa', 'caregiver')
ON DUPLICATE KEY UPDATE email = email;

INSERT INTO caregiver_profiles (user_id, city, bio, experience_years, hourly_rate, availability_status, verified)
SELECT id, 'Brasília', 'Cuidadora com experiência em acompanhamento diário e apoio à rotina.', 5, 35.00, 'Disponível', 1
FROM users WHERE email = 'cuidadora1@cuida.com'
ON DUPLICATE KEY UPDATE user_id = user_id;

INSERT INTO caregiver_profiles (user_id, city, bio, experience_years, hourly_rate, availability_status, verified)
SELECT id, 'Águas Claras', 'Profissional focada em cuidado humanizado e acompanhamento domiciliar.', 3, 30.00, 'Disponível', 0
FROM users WHERE email = 'cuidadora2@cuida.com'
ON DUPLICATE KEY UPDATE user_id = user_id;

INSERT INTO elderlies (family_user_id, full_name, birth_date, gender, health_notes, allergies, emergency_contact_name, emergency_contact_phone)
SELECT id, 'João Ferreira Souza', '1947-02-14', 'Masculino', 'Hipertensão controlada e uso contínuo de medicação.', 'Penicilina', 'Maria Helena Souza', '(61) 99999-1111'
FROM users WHERE email = 'familia@cuida.com'
ON DUPLICATE KEY UPDATE full_name = full_name;

INSERT INTO care_tasks (elderly_id, title, description, scheduled_period, priority, status)
SELECT e.id, 'Medicação matinal', 'Confirmar administração do remédio prescrito após café da manhã.', 'Manhã', 'Alta', 'Pendente'
FROM elderlies e
JOIN users u ON u.id = e.family_user_id
WHERE u.email = 'familia@cuida.com'
LIMIT 1;
