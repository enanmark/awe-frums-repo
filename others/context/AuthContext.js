import React, { createContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import {jwtDecode} from "jwt-decode";
import { API } from '../config/Api';

export const AuthContext = createContext();

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  let refreshTimeout;

  useEffect(() => {
    const restore = async () => {
      const storedAccess = await AsyncStorage.getItem(ACCESS_KEY);
      const storedRefresh = await SecureStore.getItemAsync(REFRESH_KEY);
      if (storedAccess) {
        setAccessToken(storedAccess);
        scheduleAutoRefresh(storedAccess);
      } else if (storedRefresh) {
        await refreshTokens(storedRefresh);
      }
      setLoading(false);
    };
    restore();
  }, []);

  const saveTokens = async (access, refresh) => {
    if (access) {
      setAccessToken(access);
      await AsyncStorage.setItem(ACCESS_KEY, access);
      scheduleAutoRefresh(access);
    }
    if (refresh) {
      await SecureStore.setItemAsync(REFRESH_KEY, refresh);
    }
  };

  const clearTokens = async () => {
    setAccessToken(null);
    await AsyncStorage.removeItem(ACCESS_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
  };

  const refreshTokens = useCallback(async (refresh) => {
    try {
      const res = await fetch(`${API}/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: refresh }),
      });
      if (!res.ok) {
        await clearTokens();
        return false;
      }
      const data = await res.json();
      await saveTokens(data.accessToken, data.refreshToken);
      return true;
    } catch {
      await clearTokens();
      return false;
    }
  }, []);

  const scheduleAutoRefresh = (token) => {
    try {
      const { exp } = jwtDecode(token);
      const now = Date.now();
      const timeout = exp * 1000 - now - 60 * 1000;
      if (refreshTimeout) clearTimeout(refreshTimeout);
      refreshTimeout = setTimeout(async () => {
        const refresh = await SecureStore.getItemAsync(REFRESH_KEY);
        if (refresh) await refreshTokens(refresh);
      }, Math.max(0, timeout));
    } catch (err) {
      console.error("scheduleAutoRefresh error", err);
    }
  };

  const signIn = async ({ accessToken, refreshToken }) => {
    await saveTokens(accessToken, refreshToken);
  };

  const signOut = async () => {
    const refresh = await SecureStore.getItemAsync(REFRESH_KEY);
    if (refresh) {
      await fetch(`${API}/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: refresh }),
      });
    }
    await clearTokens();
  };

  return (
    <AuthContext.Provider value={{ accessToken, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
