'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { tareajeDiario, tiposTurno } from '@/db/schema';
import { requireRole } from '@/lib/auth';
import { esFechaFuturaEnPeru } from '@/lib/date-utils';

const registrarTurnoSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida.'),
  clienteUnidadId: z.coerce.number().int().positive('Selecciona una unidad operativa.'),
  trabajadorId: z.coerce.number().int().positive('Selecciona un vigilante o apoyo.'),
  tipoTurnoId: z.coerce.number().int().positive('Selecciona un tipo de turno.'),
  esEmpalmeRelevo: z.boolean().optional(),
  observacion: z.string().trim().max(300).optional(),
});

export interface TareajeActionState {
  error: string | null;
  success: string | null;
}

export async function registrarTareajeAction(
  _prevState: TareajeActionState,
  formData: FormData
): Promise<TareajeActionState> {
  const sesion = await requireRole(['ADMIN']);

  const parsed = registrarTurnoSchema.safeParse({
    fecha: formData.get('fecha'),
    clienteUnidadId: formData.get('clienteUnidadId'),
    trabajadorId: formData.get('trabajadorId'),
    tipoTurnoId: formData.get('tipoTurnoId'),
    esEmpalmeRelevo: formData.get('esEmpalmeRelevo') === 'on',
    observacion: formData.get('observacion') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  if (esFechaFuturaEnPeru(parsed.data.fecha)) {
    return { error: 'No se permite registrar tareaje en fechas futuras.', success: null };
  }

  const [turno] = await db
    .select()
    .from(tiposTurno)
    .where(eq(tiposTurno.id, parsed.data.tipoTurnoId))
    .limit(1);

  if (!turno) {
    return { error: 'El tipo de turno seleccionado no existe.', success: null };
  }

  const [duplicado] = await db
    .select({ id: tareajeDiario.id })
    .from(tareajeDiario)
    .where(
      and(
        eq(tareajeDiario.trabajadorId, parsed.data.trabajadorId),
        eq(tareajeDiario.fecha, parsed.data.fecha),
        eq(tareajeDiario.clienteUnidadId, parsed.data.clienteUnidadId),
        eq(tareajeDiario.tipoTurnoId, parsed.data.tipoTurnoId)
      )
    )
    .limit(1);

  if (duplicado) {
    return {
      error: 'Este trabajador ya tiene registrado ese mismo turno en esta fecha.',
      success: null,
    };
  }

  await db.insert(tareajeDiario).values({
    fecha: parsed.data.fecha,
    trabajadorId: parsed.data.trabajadorId,
    clienteUnidadId: parsed.data.clienteUnidadId,
    tipoTurnoId: parsed.data.tipoTurnoId,
    horasRegulares: turno.horasDefault,
    horasAdicionales: '0.00',
    esEmpalmeRelevo: Boolean(parsed.data.esEmpalmeRelevo),
    observacion: parsed.data.observacion || null,
    createdById: sesion.userId,
    updatedById: sesion.userId,
  });

  revalidatePath('/tareaje');
  return { error: null, success: 'Turno registrado correctamente.' };
}