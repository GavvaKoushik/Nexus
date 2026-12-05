import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { jwtDecode } from './jwtDecode';

interface AuthUser {
  email: string;
}

interface AuthContextType {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setToken: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Decode email from JWT (subject claim)
  const decodeToken = useCallback((jwt: string): AuthUser | null => {
    try {
      const payload = jwtDecode(jwt);
      if (payload?.sub) {
        return { email: payload.sub as string };
      }
    } catch {
      // invalid token
    }
    return null;
  }, []);

  // Initialise from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('nexus_token');
    if (stored) {
      const decoded = decodeToken(stored);
      if (decoded) {
        setTokenState(stored);
        setUser(decoded);
      } else {
        localStorage.removeItem('nexus_token');
      }
    }
    setIsLoading(false);
  }, [decodeToken]);

  const setToken = useCallback(
    (jwt: string) => {
      localStorage.setItem('nexus_token', jwt);
      setTokenState(jwt);
      setUser(decodeToken(jwt));
    },
    [decodeToken]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('nexus_token');
    setTokenState(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token,
        isLoading,
        setToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
