const prisma = require('../config/prisma');
const { PERMISSIONS, PERMISSION_KEYS, EDITABLE_ROLES } = require('../config/permissions');
const { httpError } = require('../utils/errors');

// Yetkiler her istekte kontrol edildiği için bellekte tutulur, güncellemede yenilenir
let cache = null;

const loadCache = async () => {
  const rows = await prisma.rolePermission.findMany();
  cache = new Map(EDITABLE_ROLES.map((role) => [role, new Set()]));
  for (const { role, permission } of rows) {
    if (cache.has(role) && PERMISSIONS[permission]) cache.get(role).add(permission);
  }
  return cache;
};

const getPermissionsForRole = async (role) => {
  if (role === 'SUPERADMIN') return [...PERMISSION_KEYS];
  const map = cache || (await loadCache());
  return [...(map.get(role) || [])];
};

const getMatrix = async () => {
  const map = cache || (await loadCache());
  return {
    roles: EDITABLE_ROLES,
    permissions: PERMISSION_KEYS.map((key) => ({ key, ...PERMISSIONS[key] })),
    matrix: Object.fromEntries(EDITABLE_ROLES.map((role) => [role, [...map.get(role)]]))
  };
};

// matrix: { ADMIN: ['WORKER_MANAGE', ...], IT: [...], WORKER: [...] }
const updateMatrix = async (matrix, performedBy) => {
  if (!matrix || typeof matrix !== 'object') {
    throw httpError("Geçersiz yetki tablosu.", 400);
  }

  const next = {};
  for (const role of EDITABLE_ROLES) {
    const list = matrix[role] ?? [];
    if (!Array.isArray(list) || list.some((p) => !PERMISSIONS[p])) {
      throw httpError(`${role} rolü için geçersiz yetki gönderildi.`, 400);
    }
    next[role] = [...new Set(list)];
  }

  const current = await getMatrix();
  const changes = [];
  for (const role of EDITABLE_ROLES) {
    const added = next[role].filter((p) => !current.matrix[role].includes(p));
    const removed = current.matrix[role].filter((p) => !next[role].includes(p));
    if (added.length) changes.push(`${role} +[${added.join(', ')}]`);
    if (removed.length) changes.push(`${role} -[${removed.join(', ')}]`);
  }

  if (changes.length === 0) {
    return current;
  }

  await prisma.$transaction([
    prisma.rolePermission.deleteMany({ where: { role: { in: EDITABLE_ROLES } } }),
    prisma.rolePermission.createMany({
      data: EDITABLE_ROLES.flatMap((role) => next[role].map((permission) => ({ role, permission })))
    }),
    prisma.workerLog.create({
      data: {
        action: "UPDATE_PERMISSIONS",
        description: `Rol yetkileri güncellendi: ${changes.join('; ')}`,
        workerId: performedBy.id
      }
    })
  ]);

  cache = null;
  return getMatrix();
};

module.exports = { getPermissionsForRole, getMatrix, updateMatrix };
