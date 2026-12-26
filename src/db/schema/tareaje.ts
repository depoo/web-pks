import {
  pgTable,
  serial,
  varchar,
  boolean,
  date,
  integer,
  numeric,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { clientesUnidades, trabajadores } from './personal';
import { usuarios } from './auth';

export const tiposTurno = pgTable('tipos_turno', {
  id: serial('id').primaryKey(),
  codigo: varchar('codigo', { length: 15 }).notNull().unique(),
  descripcion: varchar('descripcion', { length: 100 }).notNull(),
  horasDefault: numeric('horas_default', { precision: 4, scale: 2 }).notNull().default('12.00'),
  cuentaComoLaborado: boolean('cuenta_como_laborado').notNull().default(true),
  activo: boolean('activo').notNull().default(true),
});

export const tareajeDiario = pgTable(
  'tareaje_diario',
  {
    id: serial('id').primaryKey(),
    fecha: date('fecha').notNull(),
    trabajadorId: integer('trabajador_id')
      .notNull()
      .references(() => trabajadores.id, { onDelete: 'restrict' }),
    clienteUnidadId: integer('cliente_unidad_id')
      .notNull()
      .references(() => clientesUnidades.id, { onDelete: 'restrict' }),
    tipoTurnoId: integer('tipo_turno_id')
      .notNull()
      .references(() => tiposTurno.id, { onDelete: 'restrict' }),
    horasRegulares: numeric('horas_regulares', { precision: 4, scale: 2 }).notNull(),
    horasAdicionales: numeric('horas_adicionales', { precision: 4, scale: 2 })
      .notNull()
      .default('0.00'),
    esEmpalmeRelevo: boolean('es_empalme_relevo').notNull().default(false),
    observacion: text('observacion'),
    createdById: integer('created_by_id').references(() => usuarios.id, {
      onDelete: 'set null',
    }),
    updatedById: integer('updated_by_id').references(() => usuarios.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    // Permite doble turno el mismo día si es en distinta unidad o distinto tipo de turno
    uniqueIndex('uq_tareaje_trabajador_fecha_unidad_turno').on(
      table.trabajadorId,
      table.fecha,
      table.clienteUnidadId,
      table.tipoTurnoId
    ),
  ]
);