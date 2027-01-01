import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AuthMeResponse, PublicUser, ThemeId } from '../../types';
import { apiFetch, checkApiHealth } from '../api/apiClient';
import { useTheme } from '../theme/ThemeProvider';
import { isValidThemeId } from '../theme/themes.registry';
import { useLanguage } from '../i18n/LanguageContext';

interface AuthContextValue {
  user: PublicUser | null;
  adminUser: PublicUser | null;
  hasAdminSession: boolean;
  isBackendOnline: boolean;
  isLoading: boolean;
  refreshAuth: () => Promise<void>;
  loginUser: (email: string, password: string) => Promise<PublicUser>;
  registerUser: (fullName: string, email: string, password: string) => Promise<PublicUser>;
  loginAdmin: (email: string, password: string) => Promise<PublicUser>;
  logoutUser: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
  syncPreferences: (prefs: { themeId?: ThemeId; languageCode?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setTheme } = useTheme();
  const { setLanguage } = useLanguage();

  const [user, setUser] = useState<PublicUser | null>(null);
  const [adminUser, setAdminUser] = useState<PublicUser | null>(null);
  const [isBackendOnline, setIsBackendOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const applyServerPrefs = useCallback(
    (u: PublicUser) => {
      if (isValidThemeId(u.themeId)) {
        setTheme(u.themeId);
      }
      if (u.languageCode && u.languageCode.length >= 2) {
        void setLanguage(u.languageCode);
      }
    },
    [setTheme, setLanguage],
  );

  const refreshAuth = useCallback(async () => {
    const alive = await checkApiHealth(2000);
    setIsBackendOnline(alive);
    if (!alive) {
      setUser(null);
      setAdminUser(null);
      sessionStorage.removeItem('sem3_auth_active');
      setIsLoading(false);
      return;
    }
    try {
      const data = await apiFetch<AuthMeResponse>('/api/auth/me');
      setUser(data.user);
      setAdminUser(data.adminUser);
      if (data.user) sessionStorage.setItem('sem3_auth_active', '1');
      else sessionStorage.removeItem('sem3_auth_active');
    } catch {
      setUser(null);
      setAdminUser(null);
      sessionStorage.removeItem('sem3_auth_active');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const loginUser = useCallback(
    async (email: string, password: string) => {
      const res = await apiFetch<{ user: PublicUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setIsBackendOnline(true);
      setUser(res.user);
      sessionStorage.setItem('sem3_auth_active', '1');
      applyServerPrefs(res.user);
      return res.user;
    },
    [applyServerPrefs],
  );

  const registerUser = useCallback(
    async (fullName: string, email: string, password: string) => {
      const res = await apiFetch<{ user: PublicUser }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password }),
      });
      setIsBackendOnline(true);
      setUser(res.user);
      sessionStorage.setItem('sem3_auth_active', '1');
      return res.user;
    },
    [],
  );

  const loginAdmin = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{ adminUser: PublicUser }>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setIsBackendOnline(true);
    setAdminUser(res.adminUser);
    return res.adminUser;
  }, []);

  const logoutUser = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      sessionStorage.removeItem('sem3_auth_active');
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    try {
      await apiFetch('/api/auth/admin/logout', { method: 'POST' });
    } finally {
      setAdminUser(null);
    }
  }, []);

  const syncPreferences = useCallback(
    async (prefs: { themeId?: ThemeId; languageCode?: string }) => {
      if (!user || !isBackendOnline) return;
      try {
        await apiFetch('/api/auth/preferences', {
          method: 'PATCH',
          body: JSON.stringify(prefs),
        });
      } catch {
        // Offline or session expired; local preference remains intact
      }
    },
    [user, isBackendOnline],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        adminUser,
        hasAdminSession: Boolean(adminUser && adminUser.role === 'admin'),
        isBackendOnline,
        isLoading,
        refreshAuth,
        loginUser,
        registerUser,
        loginAdmin,
        logoutUser,
        logoutAdmin,
        syncPreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
