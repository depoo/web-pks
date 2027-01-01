import { config } from 'dotenv';
config({ path: '.env.local' });
import bcrypt from 'bcryptjs';
import { db } from './index';
import { clientesUnidades, tiposTurno, usuarios, entidadesBancarias } from './schema';

async function main() {
  console.log('Iniciando seed de PKS Security...');

  // 1. Usuarios iniciales (ADMIN y ALMACENERO)
  const adminHash = await bcrypt.hash('AdminPks2026!', 10);
  const almacenHash = await bcrypt.hash('AlmacenPks2026!', 10);

  await db
    .insert(usuarios)
    .values([
      {
        username: 'fchuquizuta',
        passwordHash: adminHash,
        nombreCompleto: 'Francisco Chuquizuta Llanos',
        rol: 'ADMIN',
      },
      {
        username: 'pchuquizuta',
        passwordHash: almacenHash,
        nombreCompleto: 'Paul Francis Chuquizuta Paucar',
        rol: 'ALMACENERO',
      },
    ])
    .onConflictDoNothing({ target: usuarios.username });

  // 2. Unidades operativas
  await db
    .insert(clientesUnidades)
    .values([
      { codigo: 'MAC', nombreCliente: 'Centro MAC', turnoRequerido: '24h' },
      { codigo: 'MEF', nombreCliente: 'Ministerio de Economía y Finanzas', turnoRequerido: '24h' },
      { codigo: 'VI', nombreCliente: 'Ministerio de Vivienda', turnoRequerido: '24h' },
      { codigo: 'SENAMHI', nombreCliente: 'SENAMHI', turnoRequerido: '24h' },
      { codigo: 'SD', nombreCliente: 'Soda Limón', turnoRequerido: 'Diurno 4h y Noche' },
      { codigo: 'PK', nombreCliente: 'Peak Quality', turnoRequerido: 'Solo Noche' },
      { codigo: 'FL', nombreCliente: 'Full Maquinarias', turnoRequerido: '24h' },
      { codigo: 'INDECI', nombreCliente: 'INDECI (Histórico)', turnoRequerido: '24h', activo: false },
    ])
    .onConflictDoNothing({ target: clientesUnidades.codigo });

  // 3. Tipos de turno (sin color_hex: los colores viven en el frontend)
  await db
    .insert(tiposTurno)
    .values([
      { codigo: 'D', descripcion: 'Turno Día (12h)', horasDefault: '12.00', cuentaComoLaborado: true },
      { codigo: 'N', descripcion: 'Turno Noche (12h)', horasDefault: '12.00', cuentaComoLaborado: true },
      { codigo: 'AH', descripcion: 'Apoyo por Horas (4h)', horasDefault: '4.00', cuentaComoLaborado: true },
      { codigo: 'F', descripcion: 'Feriado Laborado', horasDefault: '12.00', cuentaComoLaborado: true },
      { codigo: 'DM', descripcion: 'Descanso Médico', horasDefault: '0.00', cuentaComoLaborado: false },
      { codigo: 'FALTA', descripcion: 'Falta Injustificada', horasDefault: '0.00', cuentaComoLaborado: false },
    ])
    .onConflictDoNothing({ target: tiposTurno.codigo });


    // 4. Entidades bancarias y billeteras digitales
  await db
    .insert(entidadesBancarias)
    .values([
      { codigo: 'BCP', nombre: 'Banco de Crédito del Perú (BCP)' },
      { codigo: 'BBVA', nombre: 'BBVA Perú' },
      { codigo: 'IBK', nombre: 'Interbank' },
      { codigo: 'SCOTIA', nombre: 'Scotiabank Perú' },
      { codigo: 'BN', nombre: 'Banco de la Nación' },
      { codigo: 'YAPE', nombre: 'Yape' },
      //{ codigo: 'PLIN', nombre: 'Plin' },
    ])
    .onConflictDoNothing({ target: entidadesBancarias.codigo });

  console.log('Seed completado.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Error en el seed:', err);
  process.exit(1);
});