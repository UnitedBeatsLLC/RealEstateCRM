-- ReportSubscription (recurring valuation-report delivery) — Tick AH, 2026-12-30.
-- TARGETED DDL ONLY, per DEPLOY.md "Migrations vs the live DB": same drift-safe
-- path as 20261230_add_textcode — never run via `prisma migrate deploy`.
-- Ship path: apply with `prisma db execute` / sqlite3 against a backup-protected
-- DB, then `prisma generate`, then deploy the code.

-- CreateTable
CREATE TABLE "ReportSubscription" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "nextRunAt" DATETIME NOT NULL,
    "lastRunAt" DATETIME,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "leadId" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ReportSubscription_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ReportSubscription_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ReportSubscription_active_nextRunAt_idx" ON "ReportSubscription"("active", "nextRunAt");

-- CreateIndex
CREATE INDEX "ReportSubscription_workspaceId_idx" ON "ReportSubscription"("workspaceId");
