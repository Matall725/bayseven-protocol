/*
  Warnings:

  - You are about to drop the column `modelProvider` on the `Character` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "Provider" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "showId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "baseUrl" TEXT NOT NULL,
    "apiKey" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Provider_showId_fkey" FOREIGN KEY ("showId") REFERENCES "Show" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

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
    "providerId" TEXT,
    "modelName" TEXT NOT NULL DEFAULT 'mock-director',
    "temperature" REAL NOT NULL DEFAULT 0.8,
    "avatarSvg" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Character_showId_fkey" FOREIGN KEY ("showId") REFERENCES "Show" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Character_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Character" ("avatarSvg", "createdAt", "hiddenGoal", "id", "modelName", "name", "personalityHook", "privateSecret", "publicBio", "publicRole", "showId", "speakingStyle", "status", "temperature", "updatedAt") SELECT "avatarSvg", "createdAt", "hiddenGoal", "id", "modelName", "name", "personalityHook", "privateSecret", "publicBio", "publicRole", "showId", "speakingStyle", "status", "temperature", "updatedAt" FROM "Character";
DROP TABLE "Character";
ALTER TABLE "new_Character" RENAME TO "Character";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Provider_name_key" ON "Provider"("name");
