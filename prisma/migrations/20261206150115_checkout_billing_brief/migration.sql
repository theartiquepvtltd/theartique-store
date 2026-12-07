-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN "referenceLinks" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN "targetTimeline" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN "techRequirements" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending_payment',
    "total" REAL NOT NULL,
    "notes" TEXT,
    "companyName" TEXT,
    "billingAddress" TEXT NOT NULL DEFAULT '',
    "gstin" TEXT,
    "nextBillingDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Order" ("createdAt", "id", "notes", "status", "total", "userId") SELECT "createdAt", "id", "notes", "status", "total", "userId" FROM "Order";
DROP TABLE "Order";
ALTER TABLE "new_Order" RENAME TO "Order";
CREATE INDEX "Order_userId_createdAt_idx" ON "Order"("userId", "createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
