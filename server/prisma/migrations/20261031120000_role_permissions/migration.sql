-- CreateTable
CREATE TABLE IF NOT EXISTS "RolePermission" (
    "role" TEXT NOT NULL,
    "permission" TEXT NOT NULL,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("role","permission")
);

-- Seed: önceki sabit rol yetkilerinin karşılığı
INSERT INTO "RolePermission" ("role", "permission") VALUES
    ('ADMIN', 'WORKER_MANAGE'),
    ('ADMIN', 'SUBSCRIPTION_APPROVE'),
    ('ADMIN', 'USER_VIEW'),
    ('ADMIN', 'METER_VIEW'),
    ('ADMIN', 'METER_CREATE'),
    ('ADMIN', 'INVOICE_CREATE'),
    ('IT', 'WORKER_MANAGE'),
    ('IT', 'SUBSCRIPTION_APPROVE'),
    ('IT', 'USER_VIEW'),
    ('IT', 'METER_VIEW'),
    ('IT', 'LOG_VIEW'),
    ('WORKER', 'METER_CREATE'),
    ('WORKER', 'INVOICE_CREATE')
ON CONFLICT DO NOTHING;
