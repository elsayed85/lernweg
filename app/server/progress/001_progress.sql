CREATE TABLE IF NOT EXISTS lernweg_progress (
    learner_id text PRIMARY KEY,
    revision integer NOT NULL CHECK (revision > 0),
    progress jsonb NOT NULL CHECK (jsonb_typeof(progress) = 'object'),
    updated_at timestamptz NOT NULL DEFAULT now()
);
