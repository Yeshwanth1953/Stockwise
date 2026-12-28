import { createContext, useContext, useState, useCallback } from 'react';
import { loginRequest } from '../api/auth';
import { getErrorMessage } from '../utils/getErrorMessage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('stockwise_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await loginRequest(email, password);
      localStorage.setItem('stockwise_token', data.token);
      localStorage.setItem('stockwise_user', JSON.stringify(data.user));
      setUser(data.user);
      return true;
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed'));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('stockwise_token');
    localStorage.removeItem('stockwise_user');
    setUser(null);
  }, []);

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, error, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
