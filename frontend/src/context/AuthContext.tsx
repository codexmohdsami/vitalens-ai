
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  apiRequest,
  getAccessToken,
  setAccessToken,
  clearAccessToken,
} from "../services/api";

interface User {
  id: string;
  full_name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    full_name: string,
    email: string,
    password: string,
  ) => Promise<void>;
  logout: () => void;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      if (!getAccessToken()) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await apiRequest<User>("/auth/me");
        setUser(currentUser);
      } catch {
        clearAccessToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function login(email: string, password: string) {
    const result = await apiRequest<TokenResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    setAccessToken(result.access_token);

    try {
      const currentUser = await apiRequest<User>("/auth/me");
      setUser(currentUser);
    } catch (error) {
      clearAccessToken();
      throw error;
    }
  }

  async function signup(
    full_name: string,
    email: string,
    password: string,
  ) {
    await apiRequest<User>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ full_name, email, password }),
    });

    await login(email, password);
  }

  function logout() {
    clearAccessToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
