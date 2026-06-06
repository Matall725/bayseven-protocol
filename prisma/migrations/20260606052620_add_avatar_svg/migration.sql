-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Character" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "showId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "publicRole" TEXT NOT NULL,
    "personalityHook" TEXT NOT NULL,
    "publicBio" TEXT NOT NULL,
    "privateSecret" TEXT NOT NULL,
    "hiddenGoal" TEXT NOT NULL,
    "speakingStyle" TEXT NOT NULL,
    "modelProvider" TEXT NOT NULL DEFAULT 'mock',
    "modelName" TEXT NOT NULL DEFAULT 'mock-director',
    "temperature" REAL NOT NULL DEFAULT 0.8,
    "avatarSvg" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Character_showId_fkey" FOREIGN KEY ("showId") REFERENCES "Show" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Character" ("createdAt", "hiddenGoal", "id", "modelName", "modelProvider", "name", "personalityHook", "privateSecret", "publicBio", "publicRole", "showId", "speakingStyle", "status", "temperature", "updatedAt") SELECT "createdAt", "hiddenGoal", "id", "modelName", "modelProvider", "name", "personalityHook", "privateSecret", "publicBio", "publicRole", "showId", "speakingStyle", "status", "temperature", "updatedAt" FROM "Character";
DROP TABLE "Character";
ALTER TABLE "new_Character" RENAME TO "Character";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
