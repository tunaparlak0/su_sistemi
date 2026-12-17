const invoiceService = require('../services/invoice.service');
const { sendError } = require('../utils/errors');

const getInvoices = async (req, res) => {
  try {
    const { subscriptionId } = req.params;

    if (!subscriptionId) {
      return res.code(400).send({ error: "Abonelik numarası gereklidir." });
    }

    const invoices = await invoiceService.getInvoicesBySubscriptionId(subscriptionId);
    return res.code(200).send(invoices);
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const payInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedInvoice = await invoiceService.payInvoice(id);
    return res.code(200).send({ message: "Fatura başarıyla ödendi.", data: updatedInvoice });
  } catch (error) {
    return sendError(res, error, 400);
  }
};

const createInvoice = async (req, res) => {
  try {
    const { subscriptionId, usedWater } = req.body; 
    
    //JWT token kullanıyoruz. req.user içeriği adminAuth middleware'inden geliyor!
    const workerId = req.user?.id;

    if (!workerId) {
      return res.code(401).send({ error: "Oturum bilgisi bulunamadı." });
    }

    const invoice = await invoiceService.createInvoice({ subscriptionId, usedWater }, workerId);

    return res.code(201).send({
      message: "Fatura başarıyla oluşturuldu.",
      data: invoice
    });
  } catch (error) {
    console.error("Fatura Oluşturma Hatası:", error.message);
    return sendError(res, error, 400);
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await invoiceService.getInvoiceById(id);
    return res.code(200).send(invoice);
  } catch (error) {
    return sendError(res, error, 404);
  }
};

module.exports = { getInvoices, createInvoice, payInvoice, getInvoiceById };