-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN "phone" TEXT;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN "advanceAmount" REAL;
ALTER TABLE "Order" ADD COLUMN "advancePercent" INTEGER;
ALTER TABLE "Order" ADD COLUMN "balanceAmount" REAL;
