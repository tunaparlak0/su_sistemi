const prisma = require('../config/prisma');
const { getPermissionsForRole } = require('../services/permission.service');

// Kullanım:
//   authorize()                                -> sadece giriş yapmış olmak yeterli
//   authorize('WORKER_MANAGE')                 -> bu yetki gerekli
//   authorize(['METER_VIEW', 'LOG_VIEW'])      -> bu yetkilerden en az biri gerekli
//   authorize([], { superAdminOnly: true })    -> sadece SUPERADMIN
module.exports = (required = [], { superAdminOnly = false } = {}) => {
  const anyOf = Array.isArray(required) ? required : [required];

  return async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      return reply.code(401).send({ error: "Geçersiz veya eksik oturum token'ı!" });
    }

    // Token'daki rol 8 saat boyunca sabit kalır; pasife alınan veya rolü düşürülen
    // personelin eski token'la işlem yapmaması için güncel bilgiyi veritabanından alıyoruz
    const worker = await prisma.worker.findUnique({
      where: { id: String(request.user?.id ?? '') },
      select: { id: true, role: true, status: true }
    });

    if (!worker || worker.status !== 'ACTIVE') {
      return reply.code(401).send({ error: "Oturum geçersiz, lütfen tekrar giriş yapın." });
    }

    const permissions = await getPermissionsForRole(worker.role);
    request.user = { ...request.user, id: worker.id, role: worker.role, permissions };

    const isSuperAdmin = worker.role === 'SUPERADMIN';
    const allowed = superAdminOnly
      ? isSuperAdmin
      : anyOf.length === 0 || anyOf.some((p) => permissions.includes(p));

    if (!allowed) {
      return reply.code(403).send({ error: "Bu işlem için yetkiniz yok!" });
    }
  };
};
