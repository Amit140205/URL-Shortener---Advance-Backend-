-- DropIndex
DROP INDEX "click_analytics_clickedAt_idx";

-- DropIndex
DROP INDEX "click_analytics_shortURLId_idx";

-- CreateIndex
CREATE INDEX "click_analytics_shortURLId_clickedAt_idx" ON "click_analytics"("shortURLId", "clickedAt");
