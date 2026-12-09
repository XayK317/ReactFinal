import { onAuthStateChanged } from 'firebase/auth';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth } from './firebase';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(auth));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    }, (cause) => {
      setError(cause.message);
      setLoading(false);
    });
  }, []);

  return <SessionContext.Provider value={{ user, loading, error }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}
