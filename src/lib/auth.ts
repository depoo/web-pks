import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export type RolUsuario = 'ADMIN' | 'ALMACENERO';

export interface SessionPayload {
  userId: number;
  username: string;
  nombreCompleto: string;
  rol: RolUsuario;
}

const COOKIE_NAME = 'pks_session';
const secret = new TextEncoder().encode(process.env.SESSION_SECRET!);

export async function crearSesion(payload: SessionPayload): Promise<void> {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 horas
  });
}

export async function getSesion(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function destruirSesion(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Helper para Server Components y Server Actions:
 * Obliga a tener sesión iniciada y opcionalmente un rol permitido.
 */
export async function requireRole(rolesPermitidos?: RolUsuario[]): Promise<SessionPayload> {
  const sesion = await getSesion();
  if (!sesion) {
    redirect('/login');
  }

  if (rolesPermitidos && !rolesPermitidos.includes(sesion.rol)) {
    throw new Error('No tienes permisos suficientes para realizar esta acción.');
  }

  return sesion;
}