import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './useAuth';
import { getMeApi, loginApi } from '../services/api';
import { getToken, setToken, clearSession } from '../utils/auth';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  // Güncel rol ve yetkileri sunucudan alır (token varken çağrılır)
  const refresh = useCallback(() =>
    getMeApi()
      .then((me) => {
        setUser(me);
        return me;
      })
      .catch(() => {
        clearSession();
        setUser(null);
        return null;
      })
      .finally(() => setLoading(false)), []);

  useEffect(() => {
    if (getToken()) refresh();
    const onExpired = () => setUser(null);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [refresh]);

  const login = useCallback(async (credentials) => {
    const { token } = await loginApi(credentials);
    setToken(token);
    return refresh();
  }, [refresh]);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo(() => {
    const isSuperAdmin = user?.role === 'SUPERADMIN';
    // Sayfa/menü erişimi: superAdminOnly sayfalar sadece SUPERADMIN'e, diğerleri yetkiye göre açılır
    const canAccess = ({ permission, superAdminOnly } = {}) => {
      if (!user) return false;
      if (isSuperAdmin) return true;
      if (superAdminOnly) return false;
      return !permission || user.permissions?.includes(permission);
    };
    return { user, loading, isSuperAdmin, canAccess, login, logout, refresh };
  }, [user, loading, login, logout, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
