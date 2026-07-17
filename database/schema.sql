CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crimes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crime_type VARCHAR(120) NOT NULL,
  description TEXT,
  area VARCHAR(160) NOT NULL,
  address TEXT,
  occurred_at TIMESTAMPTZ NOT NULL,
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  severity INTEGER NOT NULL DEFAULT 1 CHECK (severity BETWEEN 1 AND 5),
  source_file VARCHAR(255),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crimes_type ON crimes (crime_type);
CREATE INDEX IF NOT EXISTS idx_crimes_area ON crimes (area);
CREATE INDEX IF NOT EXISTS idx_crimes_occurred_at ON crimes (occurred_at);
CREATE INDEX IF NOT EXISTS idx_crimes_location ON crimes (latitude, longitude);
