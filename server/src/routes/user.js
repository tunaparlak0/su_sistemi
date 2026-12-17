const userController = require('../controllers/user.controller');
const authorize = require('../middlewares/authorize');

async function userRoutes(fastify, options) {
  fastify.get('/', { preHandler: [authorize('USER_VIEW')] }, userController.getUsers);
}

module.exports = userRoutes;