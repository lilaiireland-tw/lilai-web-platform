-- Additive: old writers omit this nullable column; historical attribution remains unknown.
ALTER TABLE applications ADD COLUMN attribution_history_json TEXT
  CHECK (attribution_history_json IS NULL OR (
    json_valid(attribution_history_json) AND json_type(attribution_history_json) = 'object'
    AND json_extract(attribution_history_json, '$.version') IS 'attribution.v2'
    AND json_type(attribution_history_json, '$.touches') IS 'array'
    AND json_array_length(attribution_history_json, '$.touches') <= 32
    AND (json_type(attribution_history_json, '$.truncated') IS 'true' OR json_type(attribution_history_json, '$.truncated') IS 'false')
    AND json_type(attribution_history_json, '$.consent') IS 'object'
    AND length(CAST(attribution_history_json AS BLOB)) <= 12288
  ));
