'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { historialLaboralTrabajador, trabajadores } from '@/db/schema';
import { requireRole } from '@/lib/auth';

const eventoLaboralSchema = z.object({
  trabajadorId: z.coerce.number().int().positive('Selecciona un trabajador.'),
  tipoEvento: z.enum(['INGRESO', 'CESE', 'REINGRESO']),
  fechaEvento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida.'),
  motivo: z.string().trim().max(150).optional(),
  observacion: z.string().trim().max(300).optional(),
});

export interface HistorialActionState {
  error: string | null;
  success: string | null;
}

export async function registrarEventoLaboralAction(
  _prevState: HistorialActionState,
  formData: FormData
): Promise<HistorialActionState> {
  const sesion = await requireRole(['ADMIN']);

  const parsed = eventoLaboralSchema.safeParse({
    trabajadorId: formData.get('trabajadorId'),
    tipoEvento: formData.get('tipoEvento'),
    fechaEvento: formData.get('fechaEvento'),
    motivo: formData.get('motivo') || undefined,
    observacion: formData.get('observacion') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  const nuevoEstado = parsed.data.tipoEvento === 'CESE' ? 'BAJA' : 'ACTIVO';

  await db.transaction(async (tx) => {
    await tx.insert(historialLaboralTrabajador).values({
      trabajadorId: parsed.data.trabajadorId,
      tipoEvento: parsed.data.tipoEvento,
      fechaEvento: parsed.data.fechaEvento,
      motivo: parsed.data.motivo || null,
      observacion: parsed.data.observacion || null,
      createdById: sesion.userId,
    });

    await tx
      .update(trabajadores)
      .set({
        estadoLaboral: nuevoEstado,
        updatedById: sesion.userId,
        updatedAt: new Date(),
      })
      .where(eq(trabajadores.id, parsed.data.trabajadorId));
  });

  revalidatePath('/personal');
  revalidatePath('/personal/historial');
  revalidatePath('/tareaje');

  return {
    error: null,
    success: `Evento ${parsed.data.tipoEvento} registrado correctamente.`,
  };
}