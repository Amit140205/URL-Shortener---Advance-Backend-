-- DropIndex
DROP INDEX "click_analytics_shortURLId_clickedAt_idx";

-- CreateIndex
CREATE INDEX "click_analytics_shortURLId_clickedAt_id_idx" ON "click_analytics"("shortURLId", "clickedAt", "id");
