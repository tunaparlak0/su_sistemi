const subscriptionController = require('../controllers/subscription.controller');
const authorize = require('../middlewares/authorize');

async function subscriptionRoutes(fastify, options) {
  fastify.post('/', subscriptionController.applySubscription);
  fastify.get('/', { preHandler: [authorize('SUBSCRIPTION_APPROVE')] }, subscriptionController.getAllSubscriptions);
  fastify.post('/approve/:id', { preHandler: [authorize('SUBSCRIPTION_APPROVE')] }, subscriptionController.approveSubscription);
  fastify.post('/cancel', subscriptionController.cancelSubscription);
  fastify.post('/update-contact', subscriptionController.updateContactInfo);
  fastify.get('/logs', { preHandler: [authorize('LOG_VIEW')] }, subscriptionController.getSubscriptionLogs);
  fastify.get('/logs/:id', { preHandler: [authorize(['METER_VIEW', 'LOG_VIEW'])] }, subscriptionController.getLogsBySubscriptionId);
}

module.exports = subscriptionRoutes;