require('dotenv').config();
const fastify = require('fastify')({ logger: true });

// Zayıf veya eksik secret ile sunucunun açılmasına izin vermiyoruz
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET tanımlı değil veya 32 karakterden kısa! Sunucu başlatılmadı.');
  process.exit(1);
}

const JWT_ISSUER = 'su-sistemi';

fastify.register(require('@fastify/jwt'), {
  secret: process.env.JWT_SECRET,
  sign: { algorithm: 'HS256', iss: JWT_ISSUER, expiresIn: '8h' },
  // Sadece HS256 kabul edilir; süresiz (exp'siz) veya başka issuer'lı token reddedilir
  verify: { algorithms: ['HS256'], allowedIss: JWT_ISSUER, requiredClaims: ['exp', 'iat'], maxAge: '8h' }
});

// Sadece kendi arayüzümüze izin veriyoruz (virgülle birden fazla adres verilebilir).
// Token Authorization başlığında gittiği için çerez/credentials gerekmiyor
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

fastify.register(require('@fastify/cors'), {
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
});

// Route kayıtları...
fastify.register(require('./routes/subscription'), { prefix: '/subscriptions' });
fastify.register(require('./routes/invoice'), { prefix: '/invoices' });
fastify.register(require('./routes/user'), { prefix: '/users' });
fastify.register(require('./routes/auth'));
fastify.register(require('./routes/meter'), { prefix: '/meters' });
fastify.register(require('./routes/worker'), { prefix: '/workers' });
fastify.register(require('./routes/permission'), { prefix: '/permissions' });

fastify.listen({ port: 3000 }, (err) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  console.log('Sunucu 3000 portunda çalışıyor...');
});