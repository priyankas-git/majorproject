import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import {
  login as loginApi,
  getCurrentUser,
  type AuthResponse,
  type User,
  type UserRole,
} from "../services/authService";
import { ApiRequestError, AUTH_TOKEN_KEY, AUTH_UNAUTHORIZED_EVENT } from "../services/api";
import { AuthContext } from "./AuthContextValue";

function getRoleFromToken(token: string): UserRole | null {
  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(normalized));
    const role = decoded.role;
    return role === "farmer" || role === "officer" || role === "admin" ? role : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(AUTH_TOKEN_KEY));
  const [role, setRole] = useState<UserRole | null>(() => {
    const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);
    return savedToken ? getRoleFromToken(savedToken) : null;
  });
  const [loading, setLoading] = useState(true);

  const clearSessionState = useCallback(() => {
    setToken(null);
    setUser(null);
    setRole(null);
  }, []);

  function logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    clearSessionState();
    setLoading(false);
    navigate("/login");
  }

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSessionState();
      setLoading(false);
      navigate("/login", { replace: true });
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== AUTH_TOKEN_KEY) return;
      if (!event.newValue) {
        clearSessionState();
        setLoading(false);
        navigate("/login", { replace: true });
        return;
      }
      setUser(null);
      setRole(getRoleFromToken(event.newValue));
      setLoading(true);
      setToken(event.newValue);
    };
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
      window.removeEventListener("storage", handleStorage);
    };
  }, [clearSessionState, navigate]);

  useEffect(() => {
    let active = true;
    let retryTimer: number | undefined;

    async function restoreSession() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser(token);
        if (active) {
          setUser(currentUser);
          setRole(currentUser.role ?? getRoleFromToken(token));
          setLoading(false);
        }
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiRequestError && error.status === 401) {
          clearSessionState();
          setLoading(false);
        } else {
          // Keep the token and retry restoration after network failures or server errors.
          retryTimer = window.setTimeout(() => { void restoreSession(); }, 2500);
        }
      }
    }

    void restoreSession();
    return () => {
      active = false;
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
    };
  }, [clearSessionState, token]);

  async function authenticate(phone: string, password: string, expectedRole: UserRole) {
    const response = await loginApi(phone, password);
    if ("requires_otp" in response || "otp_required" in response) {
      throw new Error("Complete the verification step before signing in.");
    }
    return completeSession(response, expectedRole);
  }

  function completeSession(response: AuthResponse, expectedRole: UserRole) {
    const actualRole = getRoleFromToken(response.access_token);
    if (!actualRole) throw new Error("Unable to identify your account role.");
    if (actualRole !== expectedRole) {
      throw new Error(`This account is registered as ${actualRole}, not ${expectedRole}.`);
    }

    localStorage.setItem(AUTH_TOKEN_KEY, response.access_token);
    setUser(response.user);
    setRole(actualRole);
    setToken(response.access_token);
    return response.user;
  }

  return (
    <AuthContext.Provider value={{ user, token, role, loading, login: authenticate, completeLogin: completeSession, updateUser: setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
