ALTER TABLE topics
    ADD COLUMN plan_object_key varchar(255) UNIQUE,
    ADD COLUMN plan_original_name varchar(255),
    ADD COLUMN plan_size_bytes bigint CHECK (plan_size_bytes BETWEEN 1 AND 31457280),
    ADD COLUMN plan_mime_type varchar(128),
    ADD COLUMN plan_created_at timestamptz,
    ADD CONSTRAINT complete_plan_metadata
        CHECK (num_nonnulls(plan_object_key, plan_original_name, plan_size_bytes, plan_mime_type, plan_created_at) IN (0, 5));
