-- Preserve existing rooms and reports; unassigned rooms can be edited to add a block.
ALTER TABLE "dorm_rooms" ADD COLUMN IF NOT EXISTS "block" TEXT NOT NULL DEFAULT '';
ALTER TABLE "dorm_area_inspections" ADD COLUMN IF NOT EXISTS "block" TEXT NOT NULL DEFAULT '';
DROP INDEX IF EXISTS "dorm_rooms_building_id_number_key";
CREATE UNIQUE INDEX IF NOT EXISTS "dorm_rooms_building_id_block_number_key" ON "dorm_rooms"("building_id", "block", "number");
