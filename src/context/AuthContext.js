import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";

export const AuthContext = createContext();

const ACCESS_KEY = "access_token";

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore token on app load
  useEffect(() => {
    const loadStoredToken = async () => {
      try {
        const storedAccess = await AsyncStorage.getItem(ACCESS_KEY);
        if (storedAccess) {
          setAccessToken(storedAccess);
          const decoded = jwtDecode(storedAccess);
          setUserRole(decoded.user_role);
        }
      } catch (err) {
        console.error("Error restoring token:", err);
      } finally {
        setLoading(false);
      }
    };
    loadStoredToken();
  }, []);

  // Sign in (store token)
  const signIn = async ({ accessToken }) => {
    try {
      await AsyncStorage.setItem(ACCESS_KEY, accessToken);
      setAccessToken(accessToken);
      const decoded = jwtDecode(accessToken);
      setUserRole(decoded.user_role);
    } catch (err) {
      console.error("Error storing token:", err);
    }
  };

  // Sign out (remove token)
  const signOut = async () => {
    try {
      await AsyncStorage.removeItem(ACCESS_KEY);
      setAccessToken(null);
      setUserRole(null);
    } catch (err) {
      console.error("Error removing token:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        userRole,
        loading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
