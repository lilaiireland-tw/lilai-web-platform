-- Additive only: legacy writers omit these columns; historical rows remain unknown.
ALTER TABLE applications ADD COLUMN discovery_channels_json TEXT CHECK (discovery_channels_json IS NULL OR (json_valid(discovery_channels_json) AND json_type(discovery_channels_json) = 'array'));
ALTER TABLE applications ADD COLUMN discovery_other TEXT;
ALTER TABLE applications ADD COLUMN gbraid TEXT;
ALTER TABLE applications ADD COLUMN wbraid TEXT;
ALTER TABLE applications ADD COLUMN source_captured_at TEXT;
ALTER TABLE applications ADD COLUMN attribution_status TEXT CHECK (attribution_status IS NULL OR attribution_status IN ('captured', 'unconfirmed', 'not_authorized'));
