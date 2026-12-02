import { createContext } from 'react';

// Le contexte seul (séparé du Provider pour le rechargement à chaud de Vite).
export const AuthContext = createContext(null);
