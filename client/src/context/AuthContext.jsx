import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints.js';
import { setUnauthorizedHandler, tokenStore } from '../api/client.js';

// Contexte d'authentification : utilisateur connecté, connexion, déconnexion.
// Le jeton est gardé dans localStorage pour survivre au rechargement (F2).
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(Boolean(tokenStore.get()));
  const [sessionExpired, setSessionExpired] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const saveSession = useCallback(({ token, user: u }) => {
    tokenStore.set(token);
    setUser(u);
    setSessionExpired(false);
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // Au démarrage : si un jeton existe, on récupère l'utilisateur (GET /auth/me).
  useEffect(() => {
    if (!tokenStore.get()) return;
    authApi
      .me()
      .then(({ user: u }) => setUser(u))
      .catch(() => tokenStore.clear())
      .finally(() => setInitializing(false));
  }, []);

  // Jeton expiré pendant la navigation → déconnexion + retour à /login (F2).
  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStore.clear();
      setUser(null);
      setSessionExpired(true);
      navigate('/login', { replace: true, state: { from: location } });
    });
    return () => setUnauthorizedHandler(null);
  }, [navigate, location]);

  const value = useMemo(
    () => ({
      user,
      initializing,
      sessionExpired,
      isAdmin: user?.role === 'admin',
      login: async (email, password) => saveSession(await authApi.login(email, password)),
      register: async (data) => saveSession(await authApi.register(data)),
      logout,
      setUser,
    }),
    [user, initializing, sessionExpired, saveSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return ctx;
}
