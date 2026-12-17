const authService = require('../services/auth.service');
const authorize = require('../middlewares/authorize');
const loginLimiter = require('../utils/loginLimiter');
const { sendError } = require('../utils/errors');

async function authRoutes(fastify, options) {
  // Arayüz menü ve sayfa erişimini bu cevaptaki güncel yetkilere göre çizer
  fastify.get('/auth/me', { preHandler: [authorize()] }, async (req, reply) => {
    try {
      return reply.send(await authService.getProfile(req.user));
    } catch (err) {
      return sendError(reply, err, 500);
    }
  });

  fastify.post('/admin-login-secret', async (req, reply) => {
    const { id, password } = req.body || {};
    if (typeof id !== 'string' || typeof password !== 'string') {
      return reply.status(400).send({ message: "Personel ID ve şifre zorunludur." });
    }

    // Kaba kuvvet (brute force) denemelerine karşı geçici kilit
    const wait = loginLimiter.lockedFor(req.ip, id);
    if (wait > 0) {
      return reply
        .status(429)
        .header('Retry-After', wait)
        .send({ message: `Çok fazla hatalı deneme. Lütfen ${Math.ceil(wait / 60)} dakika sonra tekrar deneyin.` });
    }

    try {
      const result = await authService.adminLogin(id, password, fastify);
      loginLimiter.reset(req.ip, id);
      return reply.send(result);
    } catch (err) {
      if (err.statusCode === 401) {
        loginLimiter.recordFailure(req.ip, id);
        return reply.status(401).send({ message: err.message });
      }
      return sendError(reply, err, 500);
    }
  });
}

module.exports = authRoutes;
