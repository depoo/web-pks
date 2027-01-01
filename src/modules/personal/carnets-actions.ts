'use server';

import { and, eq, ne } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { carnetsSucamec } from '@/db/schema';
import { requireRole } from '@/lib/auth';

const carnetSchema = z.object({
  trabajadorId: z.coerce.number().int().positive('Selecciona un trabajador.'),
  numeroCarnet: z.string().trim().min(4, 'Ingresa un N.º de carné válido.').max(30),
  numeroExpediente: z.string().trim().max(40).optional(),
  fechaEmision: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha de emisión inválida.'),
  fechaVencimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha de vencimiento inválida.'),
});

const editarCarnetSchema = carnetSchema.extend({
  carnetId: z.coerce.number().int().positive(),
});

export interface CarnetActionState {
  error: string | null;
  success: string | null;
}

export async function registrarCarnetAction(
  _prevState: CarnetActionState,
  formData: FormData
): Promise<CarnetActionState> {
  const sesion = await requireRole(['ADMIN']);

  const parsed = carnetSchema.safeParse({
    trabajadorId: formData.get('trabajadorId'),
    numeroCarnet: formData.get('numeroCarnet'),
    numeroExpediente: formData.get('numeroExpediente') || undefined,
    fechaEmision: formData.get('fechaEmision'),
    fechaVencimiento: formData.get('fechaVencimiento'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  if (parsed.data.fechaVencimiento <= parsed.data.fechaEmision) {
    return {
      error: 'La fecha de vencimiento debe ser posterior a la fecha de emisión.',
      success: null,
    };
  }

  await db.transaction(async (tx) => {
    // Desactivar carné anterior del trabajador para mantener historial de renovaciones
    await tx
      .update(carnetsSucamec)
      .set({ activo: false, updatedById: sesion.userId, updatedAt: new Date() })
      .where(
        and(
          eq(carnetsSucamec.trabajadorId, parsed.data.trabajadorId),
          eq(carnetsSucamec.activo, true)
        )
      );

    await tx.insert(carnetsSucamec).values({
      trabajadorId: parsed.data.trabajadorId,
      numeroCarnet: parsed.data.numeroCarnet.toUpperCase(),
      numeroExpediente: parsed.data.numeroExpediente?.toUpperCase() || null,
      modalidad: 'VIGILANCIA_PRIVADA',
      fechaEmision: parsed.data.fechaEmision,
      fechaVencimiento: parsed.data.fechaVencimiento,
      activo: true,
      createdById: sesion.userId,
      updatedById: sesion.userId,
    });
  });

  revalidatePath('/personal/carnets');
  revalidatePath('/personal');
  return { error: null, success: 'Carné SUCAMEC registrado correctamente.' };
}

export async function actualizarCarnetAction(
  _prevState: CarnetActionState,
  formData: FormData
): Promise<CarnetActionState> {
  const sesion = await requireRole(['ADMIN']);

  const parsed = editarCarnetSchema.safeParse({
    carnetId: formData.get('carnetId'),
    trabajadorId: formData.get('trabajadorId'),
    numeroCarnet: formData.get('numeroCarnet'),
    numeroExpediente: formData.get('numeroExpediente') || undefined,
    fechaEmision: formData.get('fechaEmision'),
    fechaVencimiento: formData.get('fechaVencimiento'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  if (parsed.data.fechaVencimiento <= parsed.data.fechaEmision) {
    return {
      error: 'La fecha de vencimiento debe ser posterior a la fecha de emisión.',
      success: null,
    };
  }

  const [duplicado] = await db
    .select({ id: carnetsSucamec.id })
    .from(carnetsSucamec)
    .where(
      and(
        eq(carnetsSucamec.numeroCarnet, parsed.data.numeroCarnet.toUpperCase()),
        ne(carnetsSucamec.id, parsed.data.carnetId)
      )
    )
    .limit(1);

  if (duplicado) {
    return { error: 'Ya existe otro registro con ese N.º de carné.', success: null };
  }

  await db
    .update(carnetsSucamec)
    .set({
      numeroCarnet: parsed.data.numeroCarnet.toUpperCase(),
      numeroExpediente: parsed.data.numeroExpediente?.toUpperCase() || null,
      fechaEmision: parsed.data.fechaEmision,
      fechaVencimiento: parsed.data.fechaVencimiento,
      updatedById: sesion.userId,
      updatedAt: new Date(),
    })
    .where(eq(carnetsSucamec.id, parsed.data.carnetId));

  revalidatePath('/personal/carnets');
  return { error: null, success: 'Carné actualizado correctamente.' };
}

export async function toggleEstadoCarnetAction(
  carnetId: number,
  activoActual: boolean
): Promise<void> {
  const sesion = await requireRole(['ADMIN']);

  await db
    .update(carnetsSucamec)
    .set({
      activo: !activoActual,
      updatedById: sesion.userId,
      updatedAt: new Date(),
    })
    .where(eq(carnetsSucamec.id, carnetId));

  revalidatePath('/personal/carnets');
}