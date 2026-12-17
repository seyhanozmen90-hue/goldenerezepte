-- Rollback der Migration (Zeitfelder + Blog). Entfernt NUR die neuen Spalten und Tabellen.
-- Die ursprünglichen Rezeptdaten (Titel, Texte, Bilder, URLs, Zeiten) werden nicht angefasst.
-- Vorher IMMER sichern: node --env-file=.env scripts/audit/db-migrate.js export --schema=public
DROP TABLE IF EXISTS "BlogPost";
DROP TABLE IF EXISTS "BlogCategory";
ALTER TABLE "Recipe" DROP COLUMN IF EXISTS "bakeTime",
DROP COLUMN IF EXISTS "chillTime",
DROP COLUMN IF EXISTS "contentUpdatedAt",
DROP COLUMN IF EXISTS "freezeTime",
DROP COLUMN IF EXISTS "marinateTime",
DROP COLUMN IF EXISTS "proofTime",
DROP COLUMN IF EXISTS "restTime",
DROP COLUMN IF EXISTS "servingsUnit",
DROP COLUMN IF EXISTS "timeNote",
DROP COLUMN IF EXISTS "timesEstimated",
DROP COLUMN IF EXISTS "timesReviewed",
DROP COLUMN IF EXISTS "totalTimeMinutes";
