-- BlogPost.hasCta (render lead-capture form on the post) — Tick AF, 2026-12-30.
-- TARGETED DDL ONLY, per DEPLOY.md "Migrations vs the live DB": same drift-safe
-- path as 20261230_add_textcode — never run via `prisma migrate deploy`.
-- Ship path: apply with `prisma db execute` / sqlite3 against a backup-protected
-- DB, then `prisma generate`, then deploy the code.

ALTER TABLE "BlogPost" ADD COLUMN "hasCta" BOOLEAN NOT NULL DEFAULT false;
