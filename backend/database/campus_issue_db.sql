-- =========================================================
-- Campus Issue Reporting App DB (MariaDB/MySQL)
-- =========================================================
CREATE DATABASE IF NOT EXISTS campus_issue_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE campus_issue_db;

DROP TABLE IF EXISTS issue_updates;
DROP TABLE IF EXISTS issues;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  username VARCHAR(60) UNIQUE NOT NULL,
  email VARCHAR(120) UNIQUE NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','mahasiswa') NOT NULL DEFAULT 'mahasiswa',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE issues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reporter_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  location VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  photo_path VARCHAR(255) NULL,
  after_photo_path VARCHAR(255) NULL,
  current_status ENUM('submitted','received','in_progress','done') NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT fk_issue_user FOREIGN KEY (reporter_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_issue_status (current_status, created_at),
  INDEX idx_issue_reporter (reporter_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE issue_updates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  issue_id INT NOT NULL,
  status ENUM('submitted','received','in_progress','done') NOT NULL,
  note VARCHAR(255) NULL,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_update_issue FOREIGN KEY (issue_id) REFERENCES issues(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_update_user FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_update_issue (issue_id, created_at)
) ENGINE=InnoDB;

-- Dummy admin & mahasiswa (bcrypt)
-- admin: admin / admin123
-- mhs: mhs.hidayat / mhs123
INSERT INTO users (name, username, email, password_hash, role) VALUES
('Admin Kampus','admin','admin@kampus.ac.id', '$2a$10$4tH2mGQYv2j3E0i6D0kV6eKQX7n0K1c7zQ9xXjB7Hh7w5nSx7rRr2', 'admin'),
('Hidayatullah','mhs.hidayat','mhs@kampus.ac.id', '$2a$10$9tkr2dwzHceh/pZt0s1tSezvUqKxgXq7E6Y5n33dOqvZcN3eyw0wO', 'mahasiswa');

-- Dummy issue (tanpa file foto, hanya path)
INSERT INTO issues (reporter_id, title, location, description, photo_path, current_status) VALUES
(2,'Kran Bocor','Toilet Gedung A Lantai 1','Kran terus mengalir dan membuat lantai becek.','/uploads/sample-before.jpg','in_progress');

INSERT INTO issue_updates (issue_id, status, note, created_by) VALUES
(1,'submitted','Laporan dikirim oleh mahasiswa',2),
(1,'received','Laporan diterima admin',1),
(1,'in_progress','Teknisi sedang mengecek kerusakan',1);
