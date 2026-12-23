CREATE TABLE clinics (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
);

CREATE TABLE memberships (
  user_id   UUID REFERENCES users(id),
  clinic_id UUID REFERENCES clinics(id),
  role      TEXT NOT NULL CHECK (role IN ('admin','doctor','intern','staff','patient')),
  PRIMARY KEY (user_id, clinic_id)
);