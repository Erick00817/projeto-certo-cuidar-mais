CREATE DATABASE IF NOT EXISTS cuida_mais CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cuida_mais;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(25) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('family', 'caregiver') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS caregiver_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  city VARCHAR(80),
  bio TEXT,
  experience_years INT DEFAULT 0,
  hourly_rate DECIMAL(10,2) DEFAULT 0,
  availability_status VARCHAR(40) DEFAULT 'Disponível',
  verified TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_caregiver_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS elderlies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  family_user_id INT NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  birth_date DATE NOT NULL,
  gender VARCHAR(20),
  health_notes TEXT,
  allergies TEXT,
  emergency_contact_name VARCHAR(120),
  emergency_contact_phone VARCHAR(25),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_elderly_family
    FOREIGN KEY (family_user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS care_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  elderly_id INT NOT NULL,
  title VARCHAR(120) NOT NULL,
  description TEXT,
  scheduled_period VARCHAR(30),
  priority ENUM('Baixa', 'Média', 'Alta') DEFAULT 'Média',
  status ENUM('Pendente', 'Concluída') DEFAULT 'Pendente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT fk_task_elderly
    FOREIGN KEY (elderly_id) REFERENCES elderlies(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS care_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  family_user_id INT NOT NULL,
  elderly_id INT NOT NULL,
  caregiver_user_id INT NOT NULL,
  service_date DATE NOT NULL,
  service_shift ENUM('Manhã', 'Tarde', 'Noite', 'Integral') NOT NULL,
  location VARCHAR(140) NOT NULL,
  notes TEXT,
  status ENUM('Pendente', 'Aceita', 'Recusada', 'Cancelada') DEFAULT 'Pendente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded_at TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT fk_request_family
    FOREIGN KEY (family_user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_request_elderly
    FOREIGN KEY (elderly_id) REFERENCES elderlies(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_request_caregiver
    FOREIGN KEY (caregiver_user_id) REFERENCES users(id)
    ON DELETE CASCADE
);
