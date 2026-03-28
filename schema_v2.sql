-- ─── Friend Assistant v2 — MySQL Schema (with Language + Voice support) ──────
-- Run: mysql -u root -p < schema_v2.sql

CREATE DATABASE IF NOT EXISTS friend_assistant;
USE friend_assistant;

-- Users table (with language preference)
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  preferred_lang VARCHAR(5) DEFAULT 'en',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages table (with language tag)
CREATE TABLE IF NOT EXISTS messages (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  message    TEXT NOT NULL,
  sender     ENUM('user','bot') NOT NULL,
  lang       VARCHAR(5) DEFAULT 'en',
  timestamp  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Moods table (with language context)
CREATE TABLE IF NOT EXISTS moods (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  mood       ENUM('happy','sad','stressed','bored','angry','neutral') NOT NULL,
  lang       VARCHAR(5) DEFAULT 'en',
  timestamp  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Reminders table (optional)
CREATE TABLE IF NOT EXISTS reminders (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  reminder_text TEXT NOT NULL,
  lang          VARCHAR(5) DEFAULT 'en',
  remind_at     TIMESTAMP,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_messages_user ON messages(user_id);
CREATE INDEX IF NOT EXISTS idx_moods_user    ON moods(user_id);

SELECT 'Friend Assistant v2 DB ready! 🚀' AS status;
