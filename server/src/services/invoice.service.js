const prisma = require('../config/prisma');

const getInvoicesBySubscriptionId = async (subscriptionId) => {
  const invoices = await prisma.invoice.findMany({
    where: { subscriptionId: subscriptionId },
    include: {
      subscription: {
        include: {
          meter: true,   
          owner: true   
        }
      }
    },
    orderBy: { invoiceDate: 'desc' }
  });

  return invoices;
};

const getInvoiceById = async (invoiceId) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      subscription: {
        include: {
          meter: true,
          owner: true
        }
      }
    }
  });

  if (!invoice) {
    throw new Error("Fatura bulunamadı.");
  }

  return invoice;
};

const createInvoice = async (data, workerId) => {
  const { subscriptionId, usedWater } = data;

  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId }
  });

  if (!subscription) {
    throw new Error("Belirtilen numaraya ait abonelik bulunamadı.");
  }

  if (subscription.status !== "ACTIVE") {
    throw new Error("Bu abonelik aktif durumda değil.");
  }

  const tariffType = subscription.type || "EV";

  let unitPrice = 10; 
  let taxRate = 0.10; 

  if (tariffType === "KOY") {
    unitPrice = 5;    
    taxRate = 0.05;
  } else if (tariffType === "KURUMSAL") {
    unitPrice = 20;   
    taxRate = 0.18;
  }

  const waterAmount = parseFloat(usedWater);
  const subTotal = waterAmount * unitPrice;
  const taxAmount = subTotal * taxRate;
  const totalPrice = subTotal + taxAmount;

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 15);

  const newInvoice = await prisma.invoice.create({
    data: {
      usedWater: waterAmount,
      unitPrice: unitPrice,
      taxRate: taxRate,
      totalPrice: totalPrice,
      dueDate: dueDate,
      subscriptionId: subscriptionId
    }
  });

  // WorkerLog Kaydı
  if (workerId) {
    await prisma.workerLog.create({
      data: {
        action: "CREATE_INVOICE",
        description: `${subscriptionId} numaralı abonelik için ${waterAmount} m3 tüketimli fatura kesildi.`,
        workerId: workerId
      }
    });
  }
  return newInvoice;
};

const payInvoice = async (invoiceId) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { subscription: true }
  });

  if (!invoice) {
    throw new Error("Fatura bulunamadı.");
  }

  if (invoice.isPaid) {
    throw new Error("Bu fatura zaten daha önce ödenmiştir.");
  }

  const paidInvoice = await prisma.invoice.update({
    where: { id: invoiceId },
    data: { isPaid: true, paidAt: new Date() }
  });

  // SubscriptionLog: Fatura Ödeme Logu
  await prisma.subscriptionLog.create({
    data: {
      action: "INVOICE_PAID",
      subscriptionId: invoice.subscriptionId,
      meterId: invoice.subscription.meterId || null
    }
  });

  return paidInvoice;
};

module.exports = { getInvoicesBySubscriptionId, createInvoice, payInvoice, getInvoiceById };