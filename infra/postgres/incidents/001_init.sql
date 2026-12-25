CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE incident_category AS ENUM (
    'intrusion',
    'vol',
    'degradation',
    'colis_suspect',
    'autres'
);

CREATE TYPE incident_severity AS ENUM (
    'faible',
    'moyenne',
    'critique'
);

CREATE TYPE incident_status AS ENUM (
    'nouveau',
    'en_cours',
    'traite',
    'cloture'
);

CREATE TABLE incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,

    category incident_category NOT NULL DEFAULT 'autres',
    severity incident_severity NOT NULL DEFAULT 'moyenne',
    status incident_status NOT NULL DEFAULT 'nouveau',

    site_id UUID NOT NULL,
    reported_by UUID NOT NULL,
    assigned_to UUID,

    location_description VARCHAR(255),

    occurred_at TIMESTAMPTZ NOT NULL,
    reported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT incidents_title_not_empty
        CHECK (LENGTH(TRIM(title)) > 0),

    CONSTRAINT incidents_description_not_empty
        CHECK (LENGTH(TRIM(description)) > 0)
);

CREATE TABLE incident_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    incident_id UUID NOT NULL
        REFERENCES incidents(id) ON DELETE CASCADE,

    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,

    uploaded_by UUID NOT NULL,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT attachment_size_positive
        CHECK (file_size > 0)
);

CREATE TABLE incident_classifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    incident_id UUID NOT NULL
        REFERENCES incidents(id) ON DELETE CASCADE,

    proposed_category incident_category NOT NULL,
    proposed_severity incident_severity NOT NULL,

    confidence NUMERIC(5,4),

    model_name VARCHAR(100),
    model_version VARCHAR(50),

    validated_category incident_category,
    validated_severity incident_severity,

    validated_by UUID,
    validated_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT classification_confidence_range
        CHECK (confidence IS NULL OR confidence BETWEEN 0 AND 1)
);

CREATE TABLE incident_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    incident_id UUID NOT NULL
        REFERENCES incidents(id) ON DELETE CASCADE,

    changed_by UUID NOT NULL,
    action VARCHAR(100) NOT NULL,

    old_values JSONB,
    new_values JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX incidents_site_id_idx
    ON incidents(site_id);

CREATE INDEX incidents_reported_by_idx
    ON incidents(reported_by);

CREATE INDEX incidents_assigned_to_idx
    ON incidents(assigned_to);

CREATE INDEX incidents_status_idx
    ON incidents(status);

CREATE INDEX incidents_category_idx
    ON incidents(category);

CREATE INDEX incidents_severity_idx
    ON incidents(severity);

CREATE INDEX incidents_reported_at_idx
    ON incidents(reported_at DESC);

CREATE INDEX incident_attachments_incident_id_idx
    ON incident_attachments(incident_id);

CREATE INDEX incident_classifications_incident_id_idx
    ON incident_classifications(incident_id);

CREATE INDEX incident_history_incident_id_idx
    ON incident_history(incident_id);