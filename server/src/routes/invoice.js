const invoiceController = require('../controllers/invoice.controller');
const authorize = require('../middlewares/authorize');

async function invoiceRoutes(fastify, options) {
  fastify.post('/', { preHandler: [authorize('INVOICE_CREATE')] }, invoiceController.createInvoice);
  fastify.get('/detail/:id', invoiceController.getInvoiceById); 
  fastify.patch('/:id/pay', invoiceController.payInvoice);
  fastify.get('/:subscriptionId', invoiceController.getInvoices);
}

module.exports = invoiceRoutes;