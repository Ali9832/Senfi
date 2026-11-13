-- Apply once to an existing PostgreSQL database before deploying the updated API.
CREATE TABLE IF NOT EXISTS "dorm_area_inspections" (
  "id" CHAR(36) NOT NULL PRIMARY KEY,
  "building_id" CHAR(36) NOT NULL REFERENCES "buildings"("id") ON DELETE RESTRICT,
  "user_id" CHAR(36) NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "inspection_type" TEXT NOT NULL,
  "location_value" TEXT NOT NULL,
  "results" JSONB NOT NULL,
  "details" JSONB NOT NULL,
  "custom_items" JSONB NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "dorm_area_inspections_building_id_inspection_type_created_at_idx"
  ON "dorm_area_inspections"("building_id", "inspection_type", "created_at");
