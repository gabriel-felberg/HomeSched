-- Add nullable ownership and Supabase identity fields. Existing rows are retained.
ALTER TABLE "User" ADD COLUMN "authId" TEXT;
ALTER TABLE "Client" ADD COLUMN "ownerId" TEXT;
ALTER TABLE "Sched" ADD COLUMN "ownerId" TEXT;

CREATE UNIQUE INDEX "User_authId_key" ON "User"("authId");
CREATE INDEX "Client_ownerId_idx" ON "Client"("ownerId");
CREATE INDEX "Sched_ownerId_idx" ON "Sched"("ownerId");

ALTER TABLE "Client" ADD CONSTRAINT "Client_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Sched" ADD CONSTRAINT "Sched_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Safely attach legacy data only when exactly one internal account exists.
-- If there are multiple accounts, preserve the rows unassigned for manual review.
UPDATE "Client"
SET "ownerId" = (SELECT MIN("id") FROM "User")
WHERE "ownerId" IS NULL
  AND (SELECT COUNT(*) FROM "User") = 1;

UPDATE "Sched"
SET "ownerId" = (SELECT MIN("id") FROM "User")
WHERE "ownerId" IS NULL
  AND (SELECT COUNT(*) FROM "User") = 1;
