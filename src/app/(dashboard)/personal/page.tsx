import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { clientesUnidades, personas, trabajadores } from "@/db/schema";
import { PersonalForm } from "@/modules/personal/trabajadores/personal-form";
import { cambiarEstadoTrabajadorAction } from "@/modules/personal/trabajadores/actions";
import Link from "next/link";
import { EditarTrabajadorModal } from "@/modules/personal/trabajadores/editar-trabajador-modal";

export default async function PersonalPage() {
  const [unidadesActivas, padron] = await Promise.all([
    db
      .select()
      .from(clientesUnidades)
      .where(eq(clientesUnidades.activo, true))
      .orderBy(asc(clientesUnidades.codigo)),
    db
      .select({
        id: trabajadores.id,
        dni: personas.dni,
        apellidos: personas.apellidos,
        nombres: personas.nombres,
        telefono: personas.telefono,
        tipoPersonal: trabajadores.tipoPersonal,
        estadoLaboral: trabajadores.estadoLaboral,
        tallaPolo: trabajadores.tallaPolo,
        tallaPantalon: trabajadores.tallaPantalon,
        tallaCalzado: trabajadores.tallaCalzado,
        unidadCodigo: clientesUnidades.codigo,
        unidadBaseId: trabajadores.unidadBaseId,
      })
      .from(trabajadores)
      .innerJoin(personas, eq(trabajadores.personaId, personas.id))
      .leftJoin(
        clientesUnidades,
        eq(trabajadores.unidadBaseId, clientesUnidades.id),
      )
      .orderBy(asc(personas.apellidos)),
  ]);

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Padrón de Personal
          </h1>
          <p className="text-sm text-slate-500">
            Alta de vigilantes, asignación de unidad base, tallas y estado
            laboral
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
            Total: {padron.length}
          </span>
          <Link
            href="/personal/cuentas"
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            Cuentas Bancarias
          </Link>
          <Link
            href="/personal/descansos"
            className="rounded-lg bg-purple-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-purple-600"
          >
            Descansos Médicos
          </Link>
          <Link
            href="/personal/historial"
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
          >
            Historial Laboral
          </Link>
          <Link
            href="/personal/carnets"
            className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-600"
          >
            Carnets SUCAMEC
          </Link>
        </div>
      </div>

      <PersonalForm unidades={unidadesActivas} />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">DNI</th>
                <th className="px-4 py-3">Apellidos y Nombres</th>
                <th className="px-4 py-3">Unidad Base</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3 text-center">Tallas (P / Pant / C)</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {padron.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-400"
                  >
                    Aún no hay personal registrado. Usa el formulario superior
                    para dar de alta tu primer vigilante.
                  </td>
                </tr>
              ) : (
                padron.map((t) => {
                  const darBaja = cambiarEstadoTrabajadorAction.bind(
                    null,
                    t.id,
                    "BAJA",
                  );
                  const reactivar = cambiarEstadoTrabajadorAction.bind(
                    null,
                    t.id,
                    "ACTIVO",
                  );

                  return (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {t.dni}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-900">
                          {t.apellidos}, {t.nombres}
                        </span>
                        {t.telefono && (
                          <span className="block text-xs text-slate-500">
                            Tel: {t.telefono}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                        {t.unidadCodigo ?? "Volante"}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {t.tipoPersonal === "APOYO_VOLANTE"
                          ? "Apoyo"
                          : "Vigilante"}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs text-slate-600">
                        {t.tallaPolo ?? "-"} / {t.tallaPantalon ?? "-"} /{" "}
                        {t.tallaCalzado ?? "-"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            t.estadoLaboral === "ACTIVO"
                              ? "bg-emerald-100 text-emerald-800"
                              : t.estadoLaboral === "EN_PRUEBA"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {t.estadoLaboral}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <EditarTrabajadorModal
                            trabajador={t}
                            unidades={unidadesActivas}
                          />
                          {t.estadoLaboral === "BAJA" ? (
                            <form action={reactivar}>
                              <button
                                type="submit"
                                className="text-xs font-semibold text-emerald-700 hover:underline"
                              >
                                Reactivar
                              </button>
                            </form>
                          ) : (
                            <form action={darBaja}>
                              <button
                                type="submit"
                                className="text-xs font-semibold text-red-600 hover:underline"
                              >
                                Dar de baja
                              </button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
