const prisma = require('../config/prisma');
const { verifyPassword, hashPassword } = require('../utils/password');
const { httpError } = require('../utils/errors');

const adminLogin = async (id, password, fastify) => {
  const worker = await prisma.worker.findUnique({
    where: { id: id },
    include: { user: true }
  });

  const { ok, needsRehash } = await verifyPassword(password, worker?.password);

  if (!worker || !ok) {
    // Var olan bir hesaba yapılan hatalı denemeyi kayıt altına alıyoruz
    if (worker) {
      await prisma.workerLog.create({
        data: { action: "LOGIN_FAILED", description: `${worker.id} hesabına hatalı şifreyle giriş denendi.`, workerId: worker.id }
      });
    }
    throw httpError("Yetkisiz erişim veya hatalı bilgi!", 401);
  }
  if (worker.status !== 'ACTIVE') {
    throw httpError("Hesap aktif değil!", 401);
  }

  // Düz metin saklanan eski şifreleri ilk başarılı girişte hash'e çeviriyoruz
  if (needsRehash) {
    await prisma.worker.update({
      where: { id: worker.id },
      data: { password: await hashPassword(password) }
    });
  }

  await prisma.workerLog.create({
    data: { action: "LOGIN", description: `${worker.id} sisteme giriş yaptı.`, workerId: worker.id }
  });

  // Token içine id ve role ekliyoruz (algoritma, issuer ve süre index.js'te tanımlı)
  const jwtToken = fastify.jwt.sign({
    id: worker.id,
    role: worker.role
  });

  return {
    message: "Giriş başarılı",
    token: jwtToken,
    user: { id: worker.id, role: worker.role, name: worker.user.name }
  };
};

// authorize middleware'i id, rol ve yetkileri zaten veritabanından doldurur
const getProfile = async ({ id, role, permissions }) => {
  const worker = await prisma.worker.findUnique({
    where: { id },
    select: { user: { select: { name: true, surname: true } } }
  });

  return { id, role, permissions, name: worker?.user?.name, surname: worker?.user?.surname };
};

module.exports = { adminLogin, getProfile };
