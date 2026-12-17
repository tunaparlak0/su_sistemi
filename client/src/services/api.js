import { getToken, clearSession } from '../utils/auth';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Tüm istekler buradan geçer: JSON gövde, token başlığı ve hata mesajı tek yerde ele alınır
async function request(endpoint, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch (err) {
    throw new Error("Sunucuya şu anda ulaşılamıyor. Lütfen daha sonra tekrar deneyin.", { cause: err });
  }

  const contentType = response.headers.get("content-type") || '';
  const result = contentType.includes("application/json") ? await response.json() : {};

  if (!response.ok) {
    // Oturum düştüyse (süre doldu, hesap pasife alındı) arayüz giriş sayfasına döner
    if (response.status === 401 && token) {
      clearSession();
      window.dispatchEvent(new Event('auth:expired'));
    }
    throw new Error(result.error || result.message || "İşlem gerçekleştirilemedi.");
  }

  return result;
}

const toList = (result, key) => (Array.isArray(result) ? result : result?.[key] || []);

// Oturum
export const loginApi = (credentials) => request('/admin-login-secret', { method: 'POST', body: credentials });
export const getMeApi = () => request('/auth/me');

// Yetkiler (sadece SUPERADMIN)
export const getPermissionsApi = () => request('/permissions');
export const updatePermissionsApi = (matrix) => request('/permissions', { method: 'PUT', body: { matrix } });

// Personel
export const getWorkersApi = async () => toList(await request('/workers'), 'workers');
export const createWorkerApi = (data) => request('/workers', { method: 'POST', body: data });
export const updateWorkerApi = (workerId, data) => request(`/workers/${encodeURIComponent(workerId)}`, { method: 'PUT', body: data });
export const getWorkerLogsApi = () => request('/workers/logs');

// Kullanıcılar
export const getUsersApi = async () => toList(await request('/users'), 'users');

// Abonelik
export const postSubscription = (data) => request('/subscriptions', { method: 'POST', body: data });
export const getSubscriptionsApi = async () => toList(await request('/subscriptions'), 'subscriptions');
export const approveSubscriptionApi = (id) => request(`/subscriptions/approve/${encodeURIComponent(id)}`, { method: 'POST' });
export const cancelSubscriptionApi = (data) => request('/subscriptions/cancel', { method: 'POST', body: data });
export const updateContactApi = (data) => request('/subscriptions/update-contact', { method: 'POST', body: data });
export const getSubscriptionLogsApi = () => request('/subscriptions/logs');
export const getSubscriptionLogsByIdApi = (id) => request(`/subscriptions/logs/${encodeURIComponent(id)}`);

// Sayaç
export const getMetersApi = () => request('/meters');

// Fatura
export const createInvoiceApi = (data) => request('/invoices', { method: 'POST', body: data });
export const getInvoicesApi = (subscriptionId) => request(`/invoices/${encodeURIComponent(subscriptionId)}`);
export const getInvoiceDetailApi = (id) => request(`/invoices/detail/${encodeURIComponent(id)}`);
export const payInvoiceApi = (id) => request(`/invoices/${encodeURIComponent(id)}/pay`, { method: 'PATCH' });
