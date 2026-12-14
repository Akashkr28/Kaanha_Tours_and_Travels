import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, login as loginRequest, setAuthToken, setUnauthorizedHandler } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem('token');
    setAuthToken(null);
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, []);

  useEffect(() => {
    setAuthToken(token);

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    getMe()
      .then((res) => setUser(res.user))
      .catch(logout)
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (username, password) => {
    const data = await loginRequest(username, password);
    localStorage.setItem('token', data.token);
    setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
