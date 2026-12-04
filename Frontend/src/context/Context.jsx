import React, { useCallback, useEffect, useMemo } from 'react';
import { getToken, decodeToken, setToken as storeToken, clearToken } from '../Helpers/auth';

const Context = React.createContext();

function Provider(props) {
  const [warning, setWarning] = React.useState(false);
  const [user, setUser] = React.useState(null);
  const [token, setTokenState] = React.useState(getToken());

  // Keep the session in localStorage in sync, so API calls and page reloads see it.
  const setToken = useCallback((next) => {
    if (next) storeToken(next);
    else clearToken();
    setTokenState(next || null);
  }, []);
  const [authReady, setAuthReady] = React.useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- signal that token state is settled after mount
    setAuthReady(true);
  }, []);

  const { user: decodedUser, isAdmin, isExpired } = useMemo(() => decodeToken(token), [token]);

  const auth = !!token;
  const admin = isAdmin;
  const decodedToken = decodedUser;

  return (
    <Context.Provider
      value={{
        auth,
        authReady,
        token,
        setToken,
        user,
        setUser,
        admin,
        warning,
        setWarning,
        decodedToken,
        isExpired,
      }}
    >
      {props.children}
    </Context.Provider>
  );
}

export { Context, Provider };
