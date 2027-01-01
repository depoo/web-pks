'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { descansosMedicos } from '@/db/schema';
import { requireRole } from '@/lib/auth';

const descansoSchema = z.object({
  trabajadorId: z.coerce.number().int().positive('Selecciona un trabajador.'),
  codigoCitt: z.string().trim().min(3, 'Ingresa el código CITT o N.º de certificado.').max(50),
  fechaInicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha de inicio inválida.'),
  fechaFin: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha de fin inválida.'),
  diagnostico: z.string().trim().max(200).optional(),
  observacion: z.string().trim().max(300).optional(),
});

export interface DescansoActionState {
  error: string | null;
  success: string | null;
}

function calcularDiasInclusivos(inicio: string, fin: string): number {
  const d1 = new Date(`${inicio}T00:00:00`);
  const d2 = new Date(`${fin}T00:00:00`);
  const diffMs = d2.getTime() - d1.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

export async function registrarDescansoMedicoAction(
  _prevState: DescansoActionState,
  formData: FormData
): Promise<DescansoActionState> {
  const sesion = await requireRole(['ADMIN']);

  const parsed = descansoSchema.safeParse({
    trabajadorId: formData.get('trabajadorId'),
    codigoCitt: formData.get('codigoCitt'),
    fechaInicio: formData.get('fechaInicio'),
    fechaFin: formData.get('fechaFin'),
    diagnostico: formData.get('diagnostico') || undefined,
    observacion: formData.get('observacion') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  if (parsed.data.fechaFin < parsed.data.fechaInicio) {
    return {
      error: 'La fecha de fin no puede ser anterior a la fecha de inicio.',
      success: null,
    };
  }

  const dias = calcularDiasInclusivos(parsed.data.fechaInicio, parsed.data.fechaFin);

  await db.insert(descansosMedicos).values({
    trabajadorId: parsed.data.trabajadorId,
    codigoCitt: parsed.data.codigoCitt.toUpperCase(),
    fechaInicio: parsed.data.fechaInicio,
    fechaFin: parsed.data.fechaFin,
    dias,
    diagnostico: parsed.data.diagnostico || null,
    observacion: parsed.data.observacion || null,
    createdById: sesion.userId,
    updatedById: sesion.userId,
  });

  revalidatePath('/personal/descansos');
  return { error: null, success: `Descanso médico registrado (${dias} día(s)).` };
}

export async function anularDescansoMedicoAction(
  descansoId: number,
  activoActual: boolean
): Promise<void> {
  const sesion = await requireRole(['ADMIN']);

  await db
    .update(descansosMedicos)
    .set({
      activo: !activoActual,
      updatedById: sesion.userId,
      updatedAt: new Date(),
    })
    .where(eq(descansosMedicos.id, descansoId));

  revalidatePath('/personal/descansos');
}