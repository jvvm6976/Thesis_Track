-- Slots are zero-based for JPA @OrderColumn. The primary key and range
-- constraint cap each team at four, even for concurrent additions.
CREATE TABLE topic_students (
    topic_id bigint NOT NULL REFERENCES topics ON DELETE CASCADE,
    student_id bigint NOT NULL UNIQUE REFERENCES users,
    slot integer NOT NULL CHECK (slot BETWEEN 0 AND 3),
    PRIMARY KEY (topic_id, slot)
);

INSERT INTO topic_students (topic_id, student_id, slot)
SELECT id, student_id, 0 FROM topics;

ALTER TABLE topics DROP COLUMN student_id;
