'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { personas, trabajadores } from '@/db/schema';
import { requireRole } from '@/lib/auth';

const crearPersonalSchema = z.object({
  dni: z.string().trim().min(8, 'El DNI debe tener al menos 8 caracteres.').max(15),
  apellidos: z.string().trim().min(2, 'Ingresa los apellidos.').max(120),
  nombres: z.string().trim().min(2, 'Ingresa los nombres.').max(120),
  telefono: z.string().trim().max(20).optional(),
  unidadBaseId: z.coerce.number().int().positive().optional(),
  tipoPersonal: z.enum(['VIGILANTE', 'APOYO_VOLANTE']).default('VIGILANTE'),
  estadoLaboral: z.enum(['EN_PRUEBA', 'ACTIVO', 'BAJA']).default('ACTIVO'),
  tallaPolo: z.string().trim().max(10).optional(),
  tallaPantalon: z.string().trim().max(10).optional(),
  tallaCalzado: z.string().trim().max(10).optional(),
});

export interface PersonalActionState {
  error: string | null;
  success: string | null;
}

export async function crearTrabajadorAction(
  _prevState: PersonalActionState,
  formData: FormData
): Promise<PersonalActionState> {
  await requireRole(['ADMIN']);

  const rawUnidad = formData.get('unidadBaseId');
  const parsed = crearPersonalSchema.safeParse({
    dni: formData.get('dni'),
    apellidos: formData.get('apellidos'),
    nombres: formData.get('nombres'),
    telefono: formData.get('telefono') || undefined,
    unidadBaseId: rawUnidad && String(rawUnidad) !== '' ? rawUnidad : undefined,
    tipoPersonal: formData.get('tipoPersonal') || 'VIGILANTE',
    estadoLaboral: formData.get('estadoLaboral') || 'ACTIVO',
    tallaPolo: formData.get('tallaPolo') || undefined,
    tallaPantalon: formData.get('tallaPantalon') || undefined,
    tallaCalzado: formData.get('tallaCalzado') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  const [existente] = await db
    .select({ id: personas.id })
    .from(personas)
    .where(eq(personas.dni, parsed.data.dni))
    .limit(1);

  if (existente) {
    return { error: `Ya existe una persona registrada con el DNI ${parsed.data.dni}.`, success: null };
  }

  await db.transaction(async (tx) => {
    const [nuevaPersona] = await tx
      .insert(personas)
      .values({
        dni: parsed.data.dni,
        apellidos: parsed.data.apellidos.toUpperCase(),
        nombres: parsed.data.nombres.toUpperCase(),
        telefono: parsed.data.telefono || null,
      })
      .returning({ id: personas.id });

    await tx.insert(trabajadores).values({
      personaId: nuevaPersona.id,
      unidadBaseId: parsed.data.unidadBaseId ?? null,
      tipoPersonal: parsed.data.tipoPersonal,
      estadoLaboral: parsed.data.estadoLaboral,
      tallaPolo: parsed.data.tallaPolo?.toUpperCase() || null,
      tallaPantalon: parsed.data.tallaPantalon?.toUpperCase() || null,
      tallaCalzado: parsed.data.tallaCalzado || null,
    });
  });

  revalidatePath('/personal');
  revalidatePath('/tareaje');
  return { error: null, success: 'Trabajador registrado correctamente.' };
}

const actualizarPersonalSchema = z.object({
  trabajadorId: z.coerce.number().int().positive(),
  telefono: z.string().trim().max(20).optional(),
  unidadBaseId: z.coerce.number().int().positive().optional(),
  tipoPersonal: z.enum(['VIGILANTE', 'APOYO_VOLANTE']).default('VIGILANTE'),
  estadoLaboral: z.enum(['EN_PRUEBA', 'ACTIVO', 'BAJA']).default('ACTIVO'),
  tallaPolo: z.string().trim().max(10).optional(),
  tallaPantalon: z.string().trim().max(10).optional(),
  tallaCalzado: z.string().trim().max(10).optional(),
});

export async function actualizarTrabajadorAction(
  _prevState: PersonalActionState,
  formData: FormData
): Promise<PersonalActionState> {
  const sesion = await requireRole(['ADMIN']);

  const rawUnidad = formData.get('unidadBaseId');
  const parsed = actualizarPersonalSchema.safeParse({
    trabajadorId: formData.get('trabajadorId'),
    telefono: formData.get('telefono') || undefined,
    unidadBaseId: rawUnidad && String(rawUnidad) !== '' ? rawUnidad : undefined,
    tipoPersonal: formData.get('tipoPersonal') || 'VIGILANTE',
    estadoLaboral: formData.get('estadoLaboral') || 'ACTIVO',
    tallaPolo: formData.get('tallaPolo') || undefined,
    tallaPantalon: formData.get('tallaPantalon') || undefined,
    tallaCalzado: formData.get('tallaCalzado') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  const [trabajador] = await db
    .select({ id: trabajadores.id, personaId: trabajadores.personaId })
    .from(trabajadores)
    .where(eq(trabajadores.id, parsed.data.trabajadorId))
    .limit(1);

  if (!trabajador) {
    return { error: 'No se encontró el trabajador.', success: null };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(personas)
      .set({ telefono: parsed.data.telefono || null })
      .where(eq(personas.id, trabajador.personaId));

    await tx
      .update(trabajadores)
      .set({
        unidadBaseId: parsed.data.unidadBaseId ?? null,
        tipoPersonal: parsed.data.tipoPersonal,
        estadoLaboral: parsed.data.estadoLaboral,
        tallaPolo: parsed.data.tallaPolo?.toUpperCase() || null,
        tallaPantalon: parsed.data.tallaPantalon?.toUpperCase() || null,
        tallaCalzado: parsed.data.tallaCalzado || null,
        updatedById: sesion.userId,
        updatedAt: new Date(),
      })
      .where(eq(trabajadores.id, trabajador.id));
  });

  revalidatePath('/personal');
  revalidatePath('/tareaje');
  return { error: null, success: 'Datos actualizados correctamente.' };
}

export async function cambiarEstadoTrabajadorAction(
  trabajadorId: number,
  nuevoEstado: 'ACTIVO' | 'EN_PRUEBA' | 'BAJA'
): Promise<void> {
  await requireRole(['ADMIN']);

  await db
    .update(trabajadores)
    .set({ estadoLaboral: nuevoEstado, updatedAt: new Date() })
    .where(eq(trabajadores.id, trabajadorId));

  revalidatePath('/personal');
  revalidatePath('/tareaje');
}