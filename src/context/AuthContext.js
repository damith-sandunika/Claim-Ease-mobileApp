import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authApi, settingsApi } from '../api';
import { TOKEN_KEY, USER_KEY, setAuthFailureCallback } from '../api/axiosInstance';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [branding, setBranding] = useState({
    company_name: 'ClaimEase Insurance',
    company_tagline: 'Sri Lanka Vehicle Insurance Claims',
    support_hotline: '+94 11 200 0000',
    support_email: 'support@claimease.lk',
    currency_prefix: 'Rs.',
  });
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } catch {
      // ignore
    }
    setUser(null);
  }, []);

  useEffect(() => {
    setAuthFailureCallback(() => {
      setUser(null);
    });

    (async () => {
      try {
        settingsApi
          .getBranding()
          .then((b) => {
            if (b) setBranding((prev) => ({ ...prev, ...b }));
          })
          .catch(() => {});

        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (token) {
          const cached = await SecureStore.getItemAsync(USER_KEY);
          if (cached) {
            setUser(JSON.parse(cached));
          }
          const freshUser = await authApi.me();
          setUser(freshUser);
          await SecureStore.setItemAsync(USER_KEY, JSON.stringify(freshUser));
        }
      } catch {
        await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
        await SecureStore.deleteItemAsync(USER_KEY).catch(() => {});
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email, password) => {
    const data = await authApi.login({ email: email.trim(), password });
    const token = data.token || data.accessToken;
    const profile = data.user || data;
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(profile));
    setUser(profile);
    return profile;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    const token = data.token || data.accessToken;
    const profile = data.user || data;
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(profile));
    setUser(profile);
    return profile;
  };

  const googleLogin = async ({ idToken, accessToken }) => {
    const data = await authApi.googleLogin({ idToken, accessToken });
    const token = data.token || data.accessToken;
    const profile = data.user || data;
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(profile));
    setUser(profile);
    return profile;
  };

  const updateUserProfile = useCallback(async (updatedUser) => {
    setUser(updatedUser);
    try {
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(updatedUser));
    } catch {
      // ignore
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, branding, loading, login, googleLogin, register, logout, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
