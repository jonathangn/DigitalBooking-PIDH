import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { clearToken, decodeToken, getToken, setToken as storeToken } from '../Helpers/auth';
import type { SessionUser } from '../types/domain';

export interface AuthContextValue {
  /** A token is present (it may still be expired; the API decides). */
  auth: boolean;
  /** True after the first mount, so guards don't redirect before the token is read. */
  authReady: boolean;
  token: string | null;
  /** Stores the session (localStorage + state); pass null to sign out. */
  setToken: (next: string | null) => void;
  admin: boolean;
  warning: boolean;
  setWarning: Dispatch<SetStateAction<boolean>>;
  decodedToken: SessionUser | null;
  isExpired: boolean;
}

const Context = createContext<AuthContextValue>({} as AuthContextValue);

function Provider({ children }: { children: ReactNode }) {
  const [warning, setWarning] = useState(false);
  const [token, setTokenState] = useState<string | null>(getToken());
  const [authReady, setAuthReady] = useState(false);

  // Keep the session in localStorage in sync, so API calls and page reloads see it.
  const setToken = useCallback((next: string | null) => {
    if (next) storeToken(next);
    else clearToken();
    setTokenState(next || null);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- signal that token state is settled after mount
    setAuthReady(true);
  }, []);

  const { user, isAdmin, isExpired } = useMemo(() => decodeToken(token), [token]);

  const value: AuthContextValue = {
    auth: Boolean(token),
    authReady,
    token,
    setToken,
    admin: isAdmin,
    warning,
    setWarning,
    decodedToken: user,
    isExpired,
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export { Context, Provider };
