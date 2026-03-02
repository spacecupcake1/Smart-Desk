-- Smart Desk Database Schema
-- Run this against your PostgreSQL database to initialise the schema

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id        SERIAL PRIMARY KEY,
  email     VARCHAR(255) UNIQUE NOT NULL,
  password  VARCHAR(255) NOT NULL,
  name      VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Desk status enum
DO $$ BEGIN
  CREATE TYPE desk_status AS ENUM ('free', 'occupied', 'absent', 'permanent');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Create desks table
CREATE TABLE IF NOT EXISTS desks (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  status      desk_status NOT NULL DEFAULT 'free',
  user_id     INT REFERENCES users(id) ON DELETE SET NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Seed 20 desks (4 rows × 5 columns)
INSERT INTO desks (name, status) VALUES
  ('A1', 'free'), ('A2', 'free'), ('A3', 'permanent'), ('A4', 'free'), ('A5', 'free'),
  ('B1', 'free'), ('B2', 'free'), ('B3', 'free'),       ('B4', 'free'), ('B5', 'free'),
  ('C1', 'free'), ('C2', 'free'), ('C3', 'free'),       ('C4', 'free'), ('C5', 'permanent'),
  ('D1', 'free'), ('D2', 'free'), ('D3', 'free'),       ('D4', 'free'), ('D5', 'free')
ON CONFLICT DO NOTHING;
