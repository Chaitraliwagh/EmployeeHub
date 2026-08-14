-- Your application.properties already has spring.jpa.hibernate.ddl-auto=update,
-- so Hibernate will add these columns automatically the next time the app
-- starts. This script is only here as a reference / for manual use if you
-- ever turn ddl-auto off.

ALTER TABLE emloyees
    ADD COLUMN department   VARCHAR(255) NULL,
    ADD COLUMN designation  VARCHAR(255) NULL,
    ADD COLUMN phone_number VARCHAR(50)  NULL,
    ADD COLUMN salary       DOUBLE       NULL,
    ADD COLUMN joining_date DATE         NULL,
    ADD COLUMN status       VARCHAR(20)  NULL DEFAULT 'ACTIVE',
    ADD COLUMN gender       VARCHAR(10)  NULL;

-- Backfill existing rows so old records show a sensible status
-- instead of blank in the UI:
UPDATE emloyees SET status = 'ACTIVE' WHERE status IS NULL;
