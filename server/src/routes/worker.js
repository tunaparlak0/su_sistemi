const workerController = require('../controllers/worker.controller');
const authorize = require('../middlewares/authorize');

async function workerRoutes(fastify, options) {
  fastify.post('/', { preHandler: [authorize('WORKER_MANAGE')] }, workerController.createWorker);
  fastify.get('/', { preHandler: [authorize('WORKER_MANAGE')] }, workerController.getAllWorkers);
  fastify.put('/:id', { preHandler: [authorize('WORKER_MANAGE')] }, workerController.updateWorker);
  fastify.get('/logs', { preHandler: [authorize('LOG_VIEW')] }, workerController.getWorkerLogs);
}

module.exports = workerRoutes;