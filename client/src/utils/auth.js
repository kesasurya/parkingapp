export const AUTH_TOKEN_KEY = 'token';
export const AUTH_USER_KEY = 'authUser';

const decodeBase64Url = (value) => {
  try {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    return atob(normalized);
  } catch {
    return null;
  }
};

export const parseJwt = (token) => {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) return null;

  try {
    return JSON.parse(decoded);
  } catch {
    return null;
  }
};

export const isTokenExpired = (token) => {
  const payload = parseJwt(token);
  if (!payload?.exp) return true;

  const expiresAtMs = payload.exp * 1000;
  return Date.now() >= expiresAtMs;
};

export const getStoredToken = () => localStorage.getItem(AUTH_TOKEN_KEY);

export const getStoredUser = () => {
  const raw = localStorage.getItem(AUTH_USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const setAuthSession = ({ token, user }) => {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  }

  if (user) {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);

  import('../socket/socketClient')
    .then(({ disconnectSocket }) => disconnectSocket())
    .catch(() => undefined);
};

export const getCurrentUserRole = () => {
  const token = getStoredToken();
  if (!token || isTokenExpired(token)) return null;

  const parsedUser = getStoredUser();
  if (parsedUser?.role) return parsedUser.role;

  const payload = parseJwt(token);
  return payload?.role || null;
};
