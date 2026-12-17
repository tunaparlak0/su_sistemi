const prisma = require('../config/prisma');
const { generateWorkerId, generateRandomPassword } = require('../utils/idGenerator');
const { hashPassword } = require('../utils/password');
const { httpError } = require('../utils/errors');

const ROLES = ['WORKER', 'IT', 'ADMIN', 'NULL', 'SUPERADMIN'];
const STATUSES = ['ACTIVE', 'INACTIVE'];

// Şifre hash'i hiçbir API cevabında dönmemeli
const workerPublicSelect = {
  id: true,
  role: true,
  status: true,
  userId: true,
  user: true
};

// SUPERADMIN rolünü sadece SUPERADMIN atayabilir
const assertCanAssignRole = (role, actorRole) => {
  if (!ROLES.includes(role)) {
    throw httpError("Geçersiz rol.", 400);
  }
  if (role === 'SUPERADMIN' && actorRole !== 'SUPERADMIN') {
    throw httpError("SUPERADMIN rolünü sadece SUPERADMIN atayabilir.", 403);
  }
};

const createUniqueWorkerId = async (name, surname) => {
  for (let i = 0; i < 10; i++) {
    const id = generateWorkerId(name, surname);
    const exists = await prisma.worker.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return id;
  }
  throw new Error("Personel ID üretilemedi, lütfen tekrar deneyin.");
};

const createWorker = async (data, performedBy) => {
  const { name, surname, mail, telephone, idNo, role } = data;

  if (!name || !surname || !mail) {
    throw new Error("Ad, soyad ve e-posta alanları zorunludur.");
  }

  // Yeni personel rolsüz (NULL) başlar, yetkisi olmaz; rolü sonradan atanır
  const newRole = role || "NULL";
  assertCanAssignRole(newRole, performedBy.role);

  const workerId = await createUniqueWorkerId(name, surname);
  const generatedPassword = generateRandomPassword();
  const passwordHash = await hashPassword(generatedPassword);

  const newWorker = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: { name, surname, mail, telephone, idNo }
    });

    const worker = await tx.worker.create({
      data: {
        id: workerId,
        role: newRole,
        status: "ACTIVE",
        password: passwordHash,
        userId: newUser.id
      },
      select: workerPublicSelect
    });

    // WorkerLog Kaydı At
    await tx.workerLog.create({
      data: {
        action: "CREATE_WORKER",
        description: `${workerId} ID'li yeni personel (${name} ${surname}) ${newRole} rolüyle oluşturuldu.`,
        workerId: performedBy.id // İşlemi yapan admin
      }
    });

    return worker;
  });

  return {
    message: "Personel başarıyla oluşturuldu.",
    // Düz şifre sadece oluşturma anında bir kez gösterilir, veritabanında hash'i durur
    generatedCredentials: { workerId: workerId, password: generatedPassword },
    worker: newWorker
  };
};

const getAllWorkers = async () => {
  return await prisma.worker.findMany({
    select: workerPublicSelect
  });
};

const updateWorker = async (targetWorkerId, data, performedBy) => {
  const { role, status, telephone, mail } = data;

  const workerRecord = await prisma.worker.findUnique({
    where: { id: targetWorkerId },
    include: { user: true }
  });

  if (!workerRecord) {
    throw httpError("Personel bulunamadı.", 404);
  }

  const isSuperAdmin = performedBy.role === 'SUPERADMIN';

  if (workerRecord.role === 'SUPERADMIN' && !isSuperAdmin) {
    throw httpError("SUPERADMIN hesabını sadece SUPERADMIN düzenleyebilir.", 403);
  }

  const roleChanged = role && role !== workerRecord.role;
  const statusChanged = status && status !== workerRecord.status;

  // Kendi rolünü yükseltmeyi veya kendini pasife alıp kilitlemeyi engelliyoruz
  if (targetWorkerId === performedBy.id && (roleChanged || statusChanged)) {
    throw httpError("Kendi rolünüzü veya durumunuzu değiştiremezsiniz.", 403);
  }

  if (roleChanged) {
    assertCanAssignRole(role, performedBy.role);
  }

  if (statusChanged && !STATUSES.includes(status)) {
    throw httpError("Geçersiz durum.", 400);
  }

  // Log'a neyin değiştiğini yazıyoruz
  const changes = [];
  if (roleChanged) changes.push(`rol: ${workerRecord.role} → ${role}`);
  if (statusChanged) changes.push(`durum: ${workerRecord.status} → ${status}`);
  if (mail && mail !== workerRecord.user.mail) changes.push(`e-posta: ${workerRecord.user.mail} → ${mail}`);
  if (telephone && telephone !== workerRecord.user.telephone) changes.push(`telefon: ${workerRecord.user.telephone || '-'} → ${telephone}`);

  const updatedWorker = await prisma.$transaction(async (tx) => {
    if (mail || telephone) {
      await tx.user.update({
        where: { id: workerRecord.userId },
        data: {
          ...(mail && { mail }),
          ...(telephone && { telephone })
        }
      });
    }

    const worker = await tx.worker.update({
      where: { id: targetWorkerId },
      data: {
        ...(roleChanged && { role }),
        ...(statusChanged && { status })
      },
      select: workerPublicSelect
    });

    // WorkerLog Kaydı At
    await tx.workerLog.create({
      data: {
        action: "UPDATE_WORKER",
        description: `${targetWorkerId} ID'li personel güncellendi${changes.length ? ` (${changes.join(', ')})` : ' (değişiklik yok)'}.`,
        workerId: performedBy.id
      }
    });

    return worker;
  });

  return {
    message: "Personel başarıyla güncellendi.",
    worker: updatedWorker
  };
};
const getWorkerLogs = async () => {
  return await prisma.workerLog.findMany({
    include: {
      worker: {
        select: workerPublicSelect
      }
    },
    orderBy: { createdAt: 'desc' }
  });
};
module.exports = { createWorker, getAllWorkers, updateWorker, getWorkerLogs };
