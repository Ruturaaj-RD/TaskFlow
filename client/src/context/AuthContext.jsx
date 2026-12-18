import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useLocation } from "react-router";

import {
  getCurrentUser,
  loginUser,
  logoutUser,
  updateProfile as updateProfileApi,
  changePassword as changePasswordApi,
  deleteAccount as deleteAccountApi,
} from "../api/auth.api.js";

import { setCsrfToken } from "../api/axios.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const location = useLocation();
  const isDemoRoute = location.pathname.startsWith("/demo");

  // Restore the session when the application loads.
  // Restore the session only outside Demo Mode.
  useEffect(() => {
    // Demo Mode does not require authentication.
    if (isDemoRoute) {
      setLoading(false);
      return;
    }

    async function restoreSession() {
      try {
        const data = await getCurrentUser();

        setUser(data.user);
        setCsrfToken(data.csrfToken);

      } catch (error) {
        if (error.response?.status === 401) {
          setUser(null);
          setCsrfToken(null);
        } else {
          console.error("Session restoration failed:", error);
          setAuthError("Unable to restore your session.");
        }

      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, [isDemoRoute]);

  // Handle automatic session expiration.
  useEffect(() => {
    function handleSessionExpired() {
      setUser(null);
      setCsrfToken(null);
      setAuthError("");
      setLoading(false);
    }

    window.addEventListener("auth:session-expired", handleSessionExpired);

    return () => {
      window.removeEventListener(
        "auth:session-expired",
        handleSessionExpired
      );
    };
  }, []);

  // Login and store the returned CSRF token.
  async function login(credentials) {
    setAuthError(null);

    const data = await loginUser(credentials);

    setUser(data.user);
    setCsrfToken(data.csrfToken);

    return data;
  }

  // Logout and clear authentication state.
  async function logout() {
    try {
      const data = await logoutUser();
      return data;
    } finally {
      setUser(null);
      setCsrfToken(null);
    }
  }

  async function updateProfile(name) {
    setAuthError(null);

    const data = await updateProfileApi(name);

    // Update the user stored in React context.
    setUser(data.user);

    return data;
  }

  async function changePassword(currentPassword, newPassword) {
    setAuthError(null);

    const data = await changePasswordApi(
      currentPassword,
      newPassword
    );

    return data;
  }

  async function deleteAccount(currentPassword) {
    setAuthError(null);

    const data = await deleteAccountApi(currentPassword);

    // Clear the authentication state after successful deletion.
    setUser(null);
    setCsrfToken(null);

    return data;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        authError,
        login,
        logout,
        updateProfile,
        changePassword,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
