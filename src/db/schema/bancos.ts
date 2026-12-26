import {
  pgTable,
  serial,
  varchar,
  boolean,
  integer,
  timestamp,
} from 'drizzle-orm/pg-core';
import { usuarios } from './auth';
import { trabajadores } from './personal';

export const entidadesBancarias = pgTable('entidades_bancarias', {
  id: serial('id').primaryKey(),
  codigo: varchar('codigo', { length: 20 }).notNull().unique(),
  nombre: varchar('nombre', { length: 120 }).notNull(),
  activo: boolean('activo').notNull().default(true),
  createdById: integer('created_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  updatedById: integer('updated_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const cuentasBancariasTrabajador = pgTable('cuentas_bancarias_trabajador', {
  id: serial('id').primaryKey(),
  trabajadorId: integer('trabajador_id')
    .notNull()
    .references(() => trabajadores.id, { onDelete: 'restrict' }),
  entidadBancariaId: integer('entidad_bancaria_id')
    .notNull()
    .references(() => entidadesBancarias.id, { onDelete: 'restrict' }),
  numeroCuenta: varchar('numero_cuenta', { length: 40 }).notNull(),
  cci: varchar('cci', { length: 30 }),
  esPrincipal: boolean('es_principal').notNull().default(false),
  activo: boolean('activo').notNull().default(true),
  createdById: integer('created_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  updatedById: integer('updated_by_id').references(() => usuarios.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});