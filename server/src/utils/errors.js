// Servislerde bilerek fırlatılan, kullanıcıya gösterilebilecek hata
const httpError = (message, statusCode = 400) => Object.assign(new Error(message), { statusCode, expose: true });

// Prisma / sistem hatalarının iç detaylarını (tablo, kolon, sorgu) dışarı sızdırmadan cevap döner.
// Servislerdeki "throw new Error('...')" mesajları kullanıcıya yönelik olduğu için aynen gönderilir.
const sendError = (res, error, statusCode = 400) => {
  if (error?.code === 'P2002') {
    return res.code(409).send({ error: "Bu kayıt zaten mevcut." });
  }

  const isUserMessage = error?.expose || error?.constructor === Error;
  if (!isUserMessage) {
    res.log.error(error);
    return res.code(500).send({ error: "Beklenmeyen bir hata oluştu." });
  }

  return res.code(error.statusCode || statusCode).send({ error: error.message });
};

module.exports = { httpError, sendError };
