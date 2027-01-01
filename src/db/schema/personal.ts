import {
  pgTable,
  serial,
  varchar,
  boolean,
  date,
  integer,
  timestamp,
  pgEnum,
  text,
} from 'drizzle-orm/pg-core';

import { usuarios } from './auth';

export const tipoPersonalEnum = pgEnum('tipo_personal', ['VIGILANTE', 'APOYO_VOLANTE']);
export const estadoLaboralEnum = pgEnum('estado_laboral', ['EN_PRUEBA', 'ACTIVO', 'BAJA']);

export const clientesUnidades = pgTable('clientes_unidades', {
  id: serial('id').primaryKey(),
  codigo: varchar('codigo', { length: 20 }).notNull().unique(),
  nombreCliente: varchar('nombre_cliente', { length: 150 }).notNull(),
  turnoRequerido: varchar('turno_requerido', { length: 100 }),
  activo: boolean('activo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const personas = pgTable('personas', {
  id: serial('id').primaryKey(),
  dni: varchar('dni', { length: 15 }).notNull().unique(),
  apellidos: varchar('apellidos', { length: 120 }).notNull(),
  nombres: varchar('nombres', { length: 120 }).notNull(),
  telefono: varchar('telefono', { length: 20 }),
  direccion: varchar('direccion', { length: 255 }),
});

export const trabajadores = pgTable('trabajadores', {
  id: serial('id').primaryKey(),
  personaId: integer('persona_id')
    .notNull()
    .unique()
    .references(() => personas.id, { onDelete: 'restrict' }),
  unidadBaseId: integer('unidad_base_id').references(() => clientesUnidades.id, {
    onDelete: 'set null',
  }),
  tipoPersonal: tipoPersonalEnum('tipo_personal').notNull().default('VIGILANTE'),
  estadoLaboral: estadoLaboralEnum('estado_laboral').notNull().default('ACTIVO'),
  fechaIngreso: date('fecha_ingreso'),
  tallaPolo: varchar('talla_polo', { length: 10 }),
  tallaPantalon: varchar('talla_pantalon', { length: 10 }),
  tallaCalzado: varchar('talla_calzado', { length: 10 }),
  createdById: integer('created_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  updatedById: integer('updated_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const descansosMedicos = pgTable('descansos_medicos', {
  id: serial('id').primaryKey(),
  trabajadorId: integer('trabajador_id')
    .notNull()
    .references(() => trabajadores.id, { onDelete: 'restrict' }),
  codigoCitt: varchar('codigo_citt', { length: 50 }).notNull(),
  fechaInicio: date('fecha_inicio').notNull(),
  fechaFin: date('fecha_fin').notNull(),
  dias: integer('dias').notNull(),
  diagnostico: varchar('diagnostico', { length: 200 }),
  observacion: text('observacion'),
  activo: boolean('activo').notNull().default(true),
  createdById: integer('created_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  updatedById: integer('updated_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const historialLaboralTrabajador = pgTable('historial_laboral_trabajador', {
  id: serial('id').primaryKey(),
  trabajadorId: integer('trabajador_id')
    .notNull()
    .references(() => trabajadores.id, { onDelete: 'restrict' }),
  tipoEvento: varchar('tipo_evento', { length: 20 }).notNull(), // 'INGRESO' | 'CESE' | 'REINGRESO'
  fechaEvento: date('fecha_evento').notNull(),
  motivo: varchar('motivo', { length: 150 }),
  observacion: text('observacion'),
  createdById: integer('created_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const carnetsSucamec = pgTable('carnets_sucamec', {
  id: serial('id').primaryKey(),
  trabajadorId: integer('trabajador_id')
    .notNull()
    .references(() => trabajadores.id, { onDelete: 'restrict' }),
  numeroCarnet: varchar('numero_carnet', { length: 30 }).notNull(),
  numeroExpediente: varchar('numero_expediente', { length: 40 }),
  modalidad: varchar('modalidad', { length: 40 }).notNull().default('VIGILANCIA_PRIVADA'),
  fechaEmision: date('fecha_emision').notNull(),
  fechaVencimiento: date('fecha_vencimiento').notNull(),
  activo: boolean('activo').notNull().default(true),
  createdById: integer('created_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  updatedById: integer('updated_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});