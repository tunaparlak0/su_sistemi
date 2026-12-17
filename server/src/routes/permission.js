const permissionController = require('../controllers/permission.controller');
const authorize = require('../middlewares/authorize');

async function permissionRoutes(fastify, options) {
  // Yetki tablosunu sadece SUPERADMIN görüntüleyip düzenleyebilir
  fastify.get('/', { preHandler: [authorize([], { superAdminOnly: true })] }, permissionController.getPermissions);
  fastify.put('/', { preHandler: [authorize([], { superAdminOnly: true })] }, permissionController.updatePermissions);
}

module.exports = permissionRoutes;
