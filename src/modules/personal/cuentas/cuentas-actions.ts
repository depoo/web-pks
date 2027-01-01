'use server';

import { and, eq, ne } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { cuentasBancariasTrabajador, entidadesBancarias } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { formatearNumeroCuenta, soloDigitos } from '@/lib/bank-utils';

const cuentaSchema = z.object({
  trabajadorId: z.coerce.number().int().positive('Selecciona un trabajador.'),
  entidadBancariaId: z.coerce.number().int().positive('Selecciona una entidad bancaria.'),
  numeroCuenta: z.string().trim().max(40).optional(),
  telefono: z.string().trim().max(20).optional(),
  cci: z.string().trim().max(30).optional(),
  esPrincipal: z.boolean().optional(),
});

const editarCuentaSchema = cuentaSchema.extend({
  cuentaId: z.coerce.number().int().positive(),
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
    numeroCuenta: formData.get('numeroCuenta') || undefined,
    telefono: formData.get('telefono') || undefined,
    cci: formData.get('cci') || undefined,
    esPrincipal: formData.get('esPrincipal') === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  const [banco] = await db
    .select({ codigo: entidadesBancarias.codigo })
    .from(entidadesBancarias)
    .where(eq(entidadesBancarias.id, parsed.data.entidadBancariaId))
    .limit(1);

  if (!banco) {
    return { error: 'La entidad bancaria seleccionada no existe.', success: null };
  }

  const esYape = banco.codigo === 'YAPE';
  const valorFinal = esYape
    ? soloDigitos(parsed.data.telefono ?? '').slice(0, 9)
    : formatearNumeroCuenta(parsed.data.numeroCuenta ?? '', banco.codigo);

  if (esYape && valorFinal.length !== 9) {
    return { error: 'Para Yape ingresa un número de celular válido de 9 dígitos.', success: null };
  }
  if (!esYape && soloDigitos(valorFinal).length < 10) {
    return { error: 'Ingresa un número de cuenta válido.', success: null };
  }

  const [duplicada] = await db
    .select({ id: cuentasBancariasTrabajador.id })
    .from(cuentasBancariasTrabajador)
    .where(
      and(
        eq(cuentasBancariasTrabajador.trabajadorId, parsed.data.trabajadorId),
        eq(cuentasBancariasTrabajador.entidadBancariaId, parsed.data.entidadBancariaId),
        eq(cuentasBancariasTrabajador.numeroCuenta, valorFinal)
      )
    )
    .limit(1);

  if (duplicada) {
    return {
      error: 'Este trabajador ya tiene registrada esa misma cuenta/Yape.',
      success: null,
    };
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
      numeroCuenta: valorFinal,
      cci: esYape ? null : parsed.data.cci || null,
      esPrincipal: Boolean(parsed.data.esPrincipal),
      createdById: sesion.userId,
      updatedById: sesion.userId,
    });
  });

  revalidatePath('/personal/cuentas');
  return { error: null, success: 'Cuenta bancaria registrada correctamente.' };
}

export async function actualizarCuentaBancariaAction(
  _prevState: CuentaActionState,
  formData: FormData
): Promise<CuentaActionState> {
  const sesion = await requireRole(['ADMIN']);

  const parsed = editarCuentaSchema.safeParse({
    cuentaId: formData.get('cuentaId'),
    trabajadorId: formData.get('trabajadorId'),
    entidadBancariaId: formData.get('entidadBancariaId'),
    numeroCuenta: formData.get('numeroCuenta') || undefined,
    telefono: formData.get('telefono') || undefined,
    cci: formData.get('cci') || undefined,
    esPrincipal: formData.get('esPrincipal') === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  const [banco] = await db
    .select({ codigo: entidadesBancarias.codigo })
    .from(entidadesBancarias)
    .where(eq(entidadesBancarias.id, parsed.data.entidadBancariaId))
    .limit(1);

  if (!banco) {
    return { error: 'La entidad bancaria seleccionada no existe.', success: null };
  }

  const esYape = banco.codigo === 'YAPE';
  const valorFinal = esYape
    ? soloDigitos(parsed.data.telefono ?? parsed.data.numeroCuenta ?? '').slice(0, 9)
    : formatearNumeroCuenta(parsed.data.numeroCuenta ?? '', banco.codigo);

  if (esYape && valorFinal.length !== 9) {
    return { error: 'Para Yape ingresa un número de celular válido de 9 dígitos.', success: null };
  }
  if (!esYape && soloDigitos(valorFinal).length < 10) {
    return { error: 'Ingresa un número de cuenta válido.', success: null };
  }

  const [duplicada] = await db
    .select({ id: cuentasBancariasTrabajador.id })
    .from(cuentasBancariasTrabajador)
    .where(
      and(
        eq(cuentasBancariasTrabajador.trabajadorId, parsed.data.trabajadorId),
        eq(cuentasBancariasTrabajador.entidadBancariaId, parsed.data.entidadBancariaId),
        eq(cuentasBancariasTrabajador.numeroCuenta, valorFinal),
        ne(cuentasBancariasTrabajador.id, parsed.data.cuentaId)
      )
    )
    .limit(1);

  if (duplicada) {
    return {
      error: 'Ya existe otra cuenta idéntica registrada para este trabajador.',
      success: null,
    };
  }

  await db.transaction(async (tx) => {
    if (parsed.data.esPrincipal) {
      await tx
        .update(cuentasBancariasTrabajador)
        .set({ esPrincipal: false, updatedById: sesion.userId, updatedAt: new Date() })
        .where(eq(cuentasBancariasTrabajador.trabajadorId, parsed.data.trabajadorId));
    }

    await tx
      .update(cuentasBancariasTrabajador)
      .set({
        entidadBancariaId: parsed.data.entidadBancariaId,
        numeroCuenta: valorFinal,
        cci: esYape ? null : parsed.data.cci || null,
        esPrincipal: Boolean(parsed.data.esPrincipal),
        updatedById: sesion.userId,
        updatedAt: new Date(),
      })
      .where(eq(cuentasBancariasTrabajador.id, parsed.data.cuentaId));
  });

  revalidatePath('/personal/cuentas');
  return { error: null, success: 'Cuenta actualizada correctamente.' };
}

export async function marcarPrincipalAction(
  cuentaId: number,
  trabajadorId: number
): Promise<void> {
  const sesion = await requireRole(['ADMIN']);

  await db.transaction(async (tx) => {
    await tx
      .update(cuentasBancariasTrabajador)
      .set({ esPrincipal: false, updatedById: sesion.userId, updatedAt: new Date() })
      .where(eq(cuentasBancariasTrabajador.trabajadorId, trabajadorId));

    await tx
      .update(cuentasBancariasTrabajador)
      .set({ esPrincipal: true, activo: true, updatedById: sesion.userId, updatedAt: new Date() })
      .where(eq(cuentasBancariasTrabajador.id, cuentaId));
  });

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