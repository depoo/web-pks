'use server';

import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import { usuarios } from '@/db/schema';
import { crearSesion, destruirSesion } from '@/lib/auth';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Ingresa tu usuario.'),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
});

export interface LoginState {
  error: string | null;
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    username: formData.get('username'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const username = parsed.data.username.toLowerCase();

  const [usuario] = await db
    .select()
    .from(usuarios)
    .where(eq(usuarios.username, username))
    .limit(1);

  if (!usuario || !usuario.activo) {
    return { error: 'Usuario o contraseña incorrectos.' };
  }

  const passwordValida = await bcrypt.compare(parsed.data.password, usuario.passwordHash);
  if (!passwordValida) {
    return { error: 'Usuario o contraseña incorrectos.' };
  }

  await crearSesion({
    userId: usuario.id,
    username: usuario.username,
    nombreCompleto: usuario.nombreCompleto,
    rol: usuario.rol,
  });

  redirect('/tareaje');
}

export async function logoutAction(): Promise<void> {
  await destruirSesion();
  redirect('/login');
}