CREATE TABLE IF NOT EXISTS darwin_usage (
    bucket text PRIMARY KEY,
    used integer NOT NULL CHECK (used >= 0),
    reset_at timestamptz NOT NULL
);
