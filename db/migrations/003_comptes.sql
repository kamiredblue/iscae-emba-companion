ALTER TABLE compte ADD COLUMN revision integer NOT NULL DEFAULT 0 CHECK(revision>=0);
ALTER TABLE audit ADD COLUMN avant jsonb;
ALTER TABLE audit ADD COLUMN apres jsonb;
