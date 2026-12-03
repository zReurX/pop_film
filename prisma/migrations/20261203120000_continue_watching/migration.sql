-- Continue watching: one row per user and title, ordered by last update.
-- Non-destructive: existing rows get mediaType 'movie' and duration 0.

-- AlterTable
ALTER TABLE "public"."StartWatch" ADD COLUMN "mediaType" TEXT NOT NULL DEFAULT 'movie',
ADD COLUMN "duration" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- DropIndex
DROP INDEX "public"."StartWatch_userId_startWatchId_key";

-- CreateIndex
CREATE UNIQUE INDEX "StartWatch_userId_mediaType_tmdbId_key" ON "public"."StartWatch"("userId", "mediaType", "tmdbId");

-- CreateIndex
CREATE INDEX "StartWatch_userId_updatedAt_idx" ON "public"."StartWatch"("userId", "updatedAt");
