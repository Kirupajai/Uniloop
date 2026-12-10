import { createContext, useContext, useEffect, useState } from 'react';
import { getSession, onSessionChange } from './session.js';
import { loadCurrentUser, signIn, signOut, signUp } from '../services/api.js';

// US-12: tells every screen who is signed in.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession()?.user || null);
  const [checking, setChecking] = useState(() => Boolean(getSession()));

  useEffect(() => {
    let active = true;
    loadCurrentUser().then((current) => {
      if (!active) return;
      setUser(current);
      setChecking(false);
    });
    const stop = onSessionChange((session) => setUser(session?.user || null));
    return () => {
      active = false;
      stop();
    };
  }, []);

  return <AuthContext.Provider value={{ user, checking, signIn, signUp, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
