// Token saklama yardımcıları. Rol ve yetkiler token'dan değil, /auth/me cevabından okunur
// (bkz. auth/AuthProvider.jsx); böylece panelden yapılan yetki değişiklikleri hemen yansır.
const TOKEN_KEY = 'token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('userRole'); // eski sürümden kalan anahtar
};
