import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './auth-context';
import { tokenStorage, setUnauthorizedHandler } from '../api/client';
import { loginRequest, meRequest, registerRequest } from '../api/auth';

// Fournit à toute l'application : l'utilisateur connecté et les actions login / register / logout.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // S'il y a un jeton au démarrage, on « charge » le temps de vérifier qu'il est encore valide.
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // Si l'API répond 401 (jeton expiré), on déconnecte automatiquement.
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  // F2 : au rechargement de la page, on retrouve l'utilisateur grâce au jeton stocké.
  useEffect(() => {
    if (!tokenStorage.get()) return;
    meRequest()
      .then((data) => setUser(data.user))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const { token, user: loggedUser } = await loginRequest({ email, password });
    tokenStorage.set(token);
    setUser(loggedUser);
    return loggedUser;
  }, []);

  const register = useCallback(async (data) => {
    const { token, user: newUser } = await registerRequest(data);
    tokenStorage.set(token);
    setUser(newUser);
    return newUser;
  }, []);

  // F12 : après une modification du profil, on remplace l'utilisateur affiché.
  const updateUser = useCallback((updated) => setUser(updated), []);

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: Boolean(user), login, register, logout, updateUser }),
    [user, loading, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
