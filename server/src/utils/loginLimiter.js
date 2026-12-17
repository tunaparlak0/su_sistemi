// Basit bellek içi deneme sınırı: aynı IP veya aynı personel ID'si için
// WINDOW_MS içinde MAX_FAILURES hatalı denemeden sonra giriş geçici olarak kilitlenir
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

const failures = new Map();

const keysFor = (ip, workerId) => [`ip:${ip}`, `id:${String(workerId).toUpperCase()}`];

const getEntry = (key) => {
  const entry = failures.get(key);
  if (entry && entry.resetAt < Date.now()) {
    failures.delete(key);
    return null;
  }
  return entry;
};

// Kilitliyse kalan süreyi (saniye) döner, değilse 0
const lockedFor = (ip, workerId) => {
  let wait = 0;
  for (const key of keysFor(ip, workerId)) {
    const entry = getEntry(key);
    if (entry && entry.count >= MAX_FAILURES) {
      wait = Math.max(wait, Math.ceil((entry.resetAt - Date.now()) / 1000));
    }
  }
  return wait;
};

const recordFailure = (ip, workerId) => {
  for (const key of keysFor(ip, workerId)) {
    const entry = getEntry(key) || { count: 0, resetAt: Date.now() + WINDOW_MS };
    entry.count += 1;
    failures.set(key, entry);
  }
};

const reset = (ip, workerId) => {
  for (const key of keysFor(ip, workerId)) failures.delete(key);
};

// Süresi dolan kayıtlar birikmesin
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of failures) if (entry.resetAt < now) failures.delete(key);
}, WINDOW_MS).unref();

module.exports = { lockedFor, recordFailure, reset };
