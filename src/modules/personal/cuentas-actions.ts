'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { cuentasBancariasTrabajador } from '@/db/schema';
import { requireRole } from '@/lib/auth';

const cuentaSchema = z.object({
  trabajadorId: z.coerce.number().int().positive('Selecciona un trabajador.'),
  entidadBancariaId: z.coerce.number().int().positive('Selecciona una entidad bancaria.'),
  numeroCuenta: z.string().trim().min(6, 'Ingresa un número de cuenta válido.').max(40),
  cci: z.string().trim().max(30).optional(),
  esPrincipal: z.boolean().optional(),
});

export interface CuentaActionState {
  error: string | null;
  success: string | null;
}

export async function registrarCuentaBancariaAction(
  _prevState: CuentaActionState,
  formData: FormData
): Promise<CuentaActionState> {
  const sesion = await requireRole(['ADMIN']);

  const parsed = cuentaSchema.safeParse({
    trabajadorId: formData.get('trabajadorId'),
    entidadBancariaId: formData.get('entidadBancariaId'),
    numeroCuenta: formData.get('numeroCuenta'),
    cci: formData.get('cci') || undefined,
    esPrincipal: formData.get('esPrincipal') === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  await db.transaction(async (tx) => {
    if (parsed.data.esPrincipal) {
      await tx
        .update(cuentasBancariasTrabajador)
        .set({ esPrincipal: false, updatedById: sesion.userId, updatedAt: new Date() })
        .where(eq(cuentasBancariasTrabajador.trabajadorId, parsed.data.trabajadorId));
    }

    await tx.insert(cuentasBancariasTrabajador).values({
      trabajadorId: parsed.data.trabajadorId,
      entidadBancariaId: parsed.data.entidadBancariaId,
      numeroCuenta: parsed.data.numeroCuenta,
      cci: parsed.data.cci || null,
      esPrincipal: Boolean(parsed.data.esPrincipal),
      createdById: sesion.userId,
      updatedById: sesion.userId,
    });
  });

  revalidatePath('/personal/cuentas');
  return { error: null, success: 'Cuenta bancaria registrada correctamente.' };
}

export async function actualizarCuentaBancariaAction(
  cuentaId: number,
  formData: FormData
): Promise<void> {
  const sesion = await requireRole(['ADMIN']);

  const entidadBancariaId = Number(formData.get('entidadBancariaId'));
  const numeroCuenta = String(formData.get('numeroCuenta') ?? '').trim();
  const cci = String(formData.get('cci') ?? '').trim() || null;

  if (!entidadBancariaId || numeroCuenta.length < 6) return;

  await db
    .update(cuentasBancariasTrabajador)
    .set({
      entidadBancariaId,
      numeroCuenta,
      cci,
      updatedById: sesion.userId,
      updatedAt: new Date(),
    })
    .where(and(eq(cuentasBancariasTrabajador.id, cuentaId)));

  revalidatePath('/personal/cuentas');
}

export async function toggleEstadoCuentaAction(
  cuentaId: number,
  activoActual: boolean
): Promise<void> {
  const sesion = await requireRole(['ADMIN']);

  await db
    .update(cuentasBancariasTrabajador)
    .set({
      activo: !activoActual,
      updatedById: sesion.userId,
      updatedAt: new Date(),
    })
    .where(eq(cuentasBancariasTrabajador.id, cuentaId));

  revalidatePath('/personal/cuentas');
}