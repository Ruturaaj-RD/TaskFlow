import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getCurrentUser,
  loginUser,
  logoutUser,
} from "../api/auth.api.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    async function restoreSession() {
      try {
        const data = await getCurrentUser();

        setUser(data.user);

      } catch (error) {
        if (error.response?.status === 401) {
          setUser(null);
        } else {
          console.error("Session restoration failed:", error);

          setAuthError(
            error.response?.data?.message ||
            "Unable to verify your session."
          );
        }

      } finally {
        setLoading(false);
      }
    }

    restoreSession();

  }, []);

  async function login(credentials) {
  setAuthError(null);

  const data = await loginUser(credentials);

  setUser(data.user);

  return data;
}

async function logout() {
  const data = await logoutUser();

  setUser(null);

  return data;
}

  return (
    <AuthContext.Provider value={{ user, setUser, loading, authError, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}