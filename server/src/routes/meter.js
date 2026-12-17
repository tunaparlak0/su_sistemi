const meterController = require('../controllers/meter.controller');
const authorize = require('../middlewares/authorize');

async function meterRoutes(fastify, options) {
  fastify.post('/', { preHandler: [authorize('METER_CREATE')] }, meterController.createMeter);
  fastify.get('/', { preHandler: [authorize('METER_VIEW')] }, meterController.getAllMeters);
}

module.exports = meterRoutes;