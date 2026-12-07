-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ServiceTier" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "price" REAL NOT NULL,
    "billingPeriod" TEXT NOT NULL,
    "features" TEXT NOT NULL,
    "turnaroundTime" TEXT,
    CONSTRAINT "ServiceTier_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ServiceTier" ("billingPeriod", "features", "id", "name", "price", "serviceId", "turnaroundTime") SELECT "billingPeriod", "features", "id", "name", "price", "serviceId", "turnaroundTime" FROM "ServiceTier";
DROP TABLE "ServiceTier";
ALTER TABLE "new_ServiceTier" RENAME TO "ServiceTier";
CREATE INDEX "ServiceTier_serviceId_idx" ON "ServiceTier"("serviceId");
CREATE UNIQUE INDEX "ServiceTier_serviceId_name_key" ON "ServiceTier"("serviceId", "name");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
