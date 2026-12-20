
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import AuthContext from "./authContext.js";
import api from "../services/api.js";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

const updateProfile = useCallback(async (profileData) => {
  const response = await api.patch("/auth/me", profileData);

  setUser(response.data.user);

  return response.data;
}, []);

  // Restore the existing login session
  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get("/auth/me");

      setUser(response.data.user);

      return response.data.user;
    } catch (error) {
      setUser(null);
      throw error;
    }
  }, []);

  // Check authentication when the application loads
  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      try {
        const response = await api.get("/auth/me");

        if (isMounted) {
          setUser(response.data.user);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Register a new student
  const register = useCallback(async (userData) => {
    const response = await api.post(
      "/auth/register",
      userData
    );

    setUser(response.data.user);

    return response.data;
  }, []);

  // Login an existing student
  const login = useCallback(async (credentials) => {
    const response = await api.post(
      "/auth/login",
      credentials
    );

    setUser(response.data.user);

    return response.data;
  }, []);

  // Logout the current student
  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }, []);
const value = useMemo(
  () => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout,
    refreshUser,
    updateProfile,
  }),
  [
    user,
    loading,
    register,
    login,
    logout,
    refreshUser,
    updateProfile,
  ]
);


  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
