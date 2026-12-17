const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);
const PREFIX = 'scrypt';
const KEY_LENGTH = 64;

// Şifreyi "scrypt$<salt>$<hash>" formatında saklanacak hale getirir
const hashPassword = async (plain) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(plain, salt, KEY_LENGTH);
  return `${PREFIX}$${salt}$${hash.toString('hex')}`;
};

const isHashed = (stored) => typeof stored === 'string' && stored.startsWith(`${PREFIX}$`);

// Eski kayıtlarda şifre düz metin duruyor olabilir; onları da doğrular,
// needsRehash ile giriş sırasında hash'e çevrilmeleri sağlanır
const verifyPassword = async (plain, stored) => {
  if (!stored) return { ok: false, needsRehash: false };

  if (!isHashed(stored)) {
    const a = Buffer.from(String(plain));
    const b = Buffer.from(String(stored));
    const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
    return { ok, needsRehash: ok };
  }

  const [, salt, hashHex] = stored.split('$');
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(String(plain), salt, expected.length);
  return { ok: crypto.timingSafeEqual(actual, expected), needsRehash: false };
};

module.exports = { hashPassword, verifyPassword, isHashed };
