import type { SessionUser } from '../types/domain';

const TOKEN_KEY = 'token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export interface DecodedSession {
  user: SessionUser | null;
  isAdmin: boolean;
  isExpired: boolean;
}

interface JwtPayload {
  sub: string;
  id: number;
  nombre: string;
  apellido: string;
  rol: { nombre: string } | string;
  exp: number;
}

/**
 * Reads the JWT payload for UI purposes only (greeting, menus, route guards).
 * The signature is NOT verified here: the API is the security boundary.
 */
export function decodeToken(token: string | null): DecodedSession {
  if (!token) return { user: null, isAdmin: false, isExpired: false };
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload) as JwtPayload;
    const isExpired = payload.exp * 1000 < Date.now();
    const rolNombre = typeof payload.rol === 'string' ? payload.rol : payload.rol?.nombre;
    return {
      user: {
        id: payload.id,
        nombre: payload.nombre,
        apellido: payload.apellido,
        email: payload.sub,
        rol: payload.rol,
      },
      isAdmin: rolNombre === 'Administrador',
      isExpired,
    };
  } catch {
    return { user: null, isAdmin: false, isExpired: false };
  }
}

export function isAdminToken(token: string | null): boolean {
  return decodeToken(token).isAdmin;
}

export function logout(): void {
  clearToken();
  window.location.href = '/login';
}
