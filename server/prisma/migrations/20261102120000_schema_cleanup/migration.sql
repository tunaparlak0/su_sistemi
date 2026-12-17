BEGIN;

-- Worker: @unique id -> primary key (WorkerLog FK önce kaldırılıp yeniden bağlanır)
ALTER TABLE "WorkerLog" DROP CONSTRAINT "WorkerLog_workerId_fkey";
DROP INDEX "Worker_id_key";
ALTER TABLE "Worker" ADD CONSTRAINT "Worker_pkey" PRIMARY KEY ("id");
ALTER TABLE "WorkerLog" ADD CONSTRAINT "WorkerLog_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "Worker"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Worker: yeni personel rolsüz başlar, durumlar ACTIVE / INACTIVE, oluşturulma tarihi
ALTER TABLE "Worker" ALTER COLUMN "role" SET DEFAULT 'NULL';
UPDATE "Worker" SET "status" = 'INACTIVE' WHERE "status" = 'PASSIVE';
ALTER TABLE "Worker" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Invoice: ödeme tarihi
ALTER TABLE "Invoice" ADD COLUMN "paidAt" TIMESTAMP(3);

-- Subscription: başlangıç tarihi sayaç oluşturulurken değil, onayda doldurulur
ALTER TABLE "Subscription" ALTER COLUMN "startDate" DROP DEFAULT;

-- SubscriptionLog: meterNo, meterId'nin birebir kopyasıydı (önce boş meterId'ler doldurulur)
UPDATE "SubscriptionLog" l SET "meterId" = l."meterNo"
  WHERE l."meterId" IS NULL AND EXISTS (SELECT 1 FROM "Meter" m WHERE m."meterNo" = l."meterNo");
ALTER TABLE "SubscriptionLog" DROP COLUMN "meterNo";

-- Foreign key ve sıralama kolonlarına index
CREATE INDEX "Invoice_subscriptionId_idx" ON "Invoice"("subscriptionId");
CREATE INDEX "WorkerLog_workerId_idx" ON "WorkerLog"("workerId");
CREATE INDEX "WorkerLog_createdAt_idx" ON "WorkerLog"("createdAt");
CREATE INDEX "SubscriptionLog_subscriptionId_idx" ON "SubscriptionLog"("subscriptionId");
CREATE INDEX "SubscriptionLog_meterId_idx" ON "SubscriptionLog"("meterId");
CREATE INDEX "SubscriptionLog_changedAt_idx" ON "SubscriptionLog"("changedAt");

COMMIT;
