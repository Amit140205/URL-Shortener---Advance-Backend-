/*
  Warnings:

  - You are about to drop the column `referrer` on the `click_analytics` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "click_analytics" DROP COLUMN "referrer",
ADD COLUMN     "referer" TEXT;
