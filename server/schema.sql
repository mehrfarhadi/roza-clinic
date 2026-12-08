CREATE TABLE IF NOT EXISTS preview_job (
 id uuid PRIMARY KEY,
 service text NOT NULL,
 state text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
