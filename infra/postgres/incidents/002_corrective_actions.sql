CREATE TYPE corrective_action_status AS ENUM (
  'a_faire',
  'en_cours',
  'terminee'
);

CREATE TABLE IF NOT EXISTS corrective_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID NOT NULL
    REFERENCES incidents(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  assigned_to UUID,
  due_date TIMESTAMPTZ,
  status corrective_action_status NOT NULL DEFAULT 'a_faire',
  created_by UUID NOT NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT corrective_actions_description_not_empty
    CHECK (LENGTH(TRIM(description)) > 0)
);

CREATE INDEX corrective_actions_incident_id_idx
  ON corrective_actions(incident_id);
