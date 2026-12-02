import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { setToken } from './api';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const t = await AsyncStorage.getItem('token');
        if (t) { setToken(t); const { data } = await api.get('/auth/me'); setUser(data); }
      } catch { setToken(null); }
      setReady(true);
    })();
  }, []);

  const authenticate = async (path, body) => {
    const { data } = await api.post(`/auth/${path}`, body);
    setToken(data.token);
    await AsyncStorage.setItem('token', data.token);
    setUser(data.user);
  };
  const logout = async () => { setToken(null); await AsyncStorage.removeItem('token'); setUser(null); };

  return <Ctx.Provider value={{ user, ready, authenticate, logout }}>{children}</Ctx.Provider>;
}
