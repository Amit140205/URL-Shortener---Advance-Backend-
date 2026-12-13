-- DropIndex
DROP INDEX "users_email_idx";

-- AlterTable
ALTER TABLE "click_analytics" ALTER COLUMN "ipAddress" DROP NOT NULL,
ALTER COLUMN "userAgent" DROP NOT NULL,
ALTER COLUMN "referrer" DROP NOT NULL,
ALTER COLUMN "country" DROP NOT NULL;
