-- TextCode (SMS sign-rider keyword auto-responder templates) — Tick Z slice 1.
-- TARGETED DDL ONLY, per DEPLOY.md "Migrations vs the live DB": the live DB has no
-- `_prisma_migrations` table and the migration history is drifted, so this file is
-- the recorded DDL carrier. It is NOT to be run via `prisma migrate deploy`.
-- Ship path: apply the statements below with `prisma db execute` / sqlite3 against a
-- timestamped-backup-protected DB, then `prisma generate`, then deploy the code.

-- CreateTable
CREATE TABLE "TextCode" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "keyword" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "listingAddress" TEXT NOT NULL DEFAULT '',
    "responseMessage" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "leadsCaptured" INTEGER NOT NULL DEFAULT 0,
    "workspaceId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TextCode_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "TextCode_workspaceId_keyword_key" ON "TextCode"("workspaceId", "keyword");

-- CreateIndex
CREATE INDEX "TextCode_workspaceId_idx" ON "TextCode"("workspaceId");
