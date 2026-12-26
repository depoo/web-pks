import { eq } from 'drizzle-orm';
import { db } from './index';
import { personas, trabajadores } from './schema';

const VIGILANTES_SEED = [
  { dni: '07618048', apellidos: 'CHAN LAU', nombres: 'JUAN CARLOS' },
  { dni: '09901785', apellidos: 'CHUQUIZUTA LLANOS', nombres: 'FRANCISCO' },
  { dni: '21486273', apellidos: 'CHAVEZ RAMOS', nombres: 'LUIS ENRIQUE' },
  { dni: '21521740', apellidos: 'VELARDE CIPRIAN', nombres: 'JOSE' },
  { dni: '21537952', apellidos: 'PEREZ CAMPOS', nombres: 'DANNY JUNIET' },
  { dni: '21572248', apellidos: 'DAVILA CHELGE', nombres: 'WILMER PORFIRIO' },
  { dni: '21575164', apellidos: 'CCENCHO SUAREZ', nombres: 'VICTOR FRANCISCO' },
  { dni: '21575354', apellidos: 'MEZA CORTEZ', nombres: 'OSCAR ELNATH' },
  { dni: '21823985', apellidos: 'ZUÑIGA MUÑANTE', nombres: 'JOSE ALFONSO' },
  { dni: '22246333', apellidos: 'VELASQUEZ REYES', nombres: 'EVARISTO FABIAN' },
  { dni: '22289136', apellidos: 'ATAJO CARBAJAL', nombres: 'OCTAVIO ANTONIO' },
  { dni: '22301232', apellidos: 'BOLIVAR CARDENAS', nombres: 'NELINHO EFRAIN' },
  { dni: '22994275', apellidos: 'TRILLO CHALCO', nombres: 'FRANCISCO GREGORIO' },
  { dni: '23209692', apellidos: 'QUINTO PARI', nombres: 'JUAN' },
  { dni: '32888174', apellidos: 'AGREDA MATTOS', nombres: 'DAVID JESUS' },
  { dni: '42265034', apellidos: 'CALDERON LUNA', nombres: 'JULIO CESAR' },
  { dni: '42922360', apellidos: 'MENDOZA GARCIA', nombres: 'MIGUEL ANGEL' },
  { dni: '43612474', apellidos: 'GAMARRA GARCIA', nombres: 'HENRY RAFAEL' },
  { dni: '43904600', apellidos: 'QUISPE BAUTISTA', nombres: 'ANDRES FIDEL' },
  { dni: '44751129', apellidos: 'TRILLO VALLES', nombres: 'GERSON' },
  { dni: '45968758', apellidos: 'BARRIOS MUÑOZ', nombres: 'ORLANDO DAVID' },
  { dni: '47658943', apellidos: 'YATACO BORJAS', nombres: 'JAVIER JESUS' },
  { dni: '62217164', apellidos: 'HUAYTA MALLQUI', nombres: 'ERICK JOSE' },
  { dni: '70067784', apellidos: 'BORJA GALA', nombres: 'JORGE ELSON' },
  { dni: '70324541', apellidos: 'BORJAS ROMANI', nombres: 'CARLOS DAVID' },
  { dni: '70392232', apellidos: 'FERNANDEZ DE LA CRUZ', nombres: 'ANTONY JEANPIERRE' },
  { dni: '72446941', apellidos: 'CHUQUIZUTA PAUCAR', nombres: 'PAUL FRANCIS' },
  { dni: '77063493', apellidos: 'HUARANCCA ANTONIO', nombres: 'DIEGO ARMANDO' },
];

async function main() {
  console.log(`Iniciando carga de ${VIGILANTES_SEED.length} vigilantes...`);

  let personasNuevas = 0;
  let trabajadoresNuevos = 0;

  await db.transaction(async (tx) => {
    for (const v of VIGILANTES_SEED) {
      let [persona] = await tx
        .select({ id: personas.id })
        .from(personas)
        .where(eq(personas.dni, v.dni))
        .limit(1);

      if (!persona) {
        [persona] = await tx
          .insert(personas)
          .values({
            dni: v.dni,
            apellidos: v.apellidos,
            nombres: v.nombres,
          })
          .returning({ id: personas.id });
        personasNuevas++;
      }

      const [trabajadorExistente] = await tx
        .select({ id: trabajadores.id })
        .from(trabajadores)
        .where(eq(trabajadores.personaId, persona.id))
        .limit(1);

      if (!trabajadorExistente) {
        await tx.insert(trabajadores).values({
          personaId: persona.id,
          tipoPersonal: 'VIGILANTE',
          estadoLaboral: 'ACTIVO',
        });
        trabajadoresNuevos++;
      }
    }
  });

  console.log(
    `Carga completada. Personas nuevas: ${personasNuevas}, Trabajadores nuevos: ${trabajadoresNuevos}.`
  );
  process.exit(0);
}

main().catch((err) => {
  console.error('Error al cargar vigilantes:', err);
  process.exit(1);
});