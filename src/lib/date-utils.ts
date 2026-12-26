const TIMEZONE_PERU = 'America/Lima';

/**
 * Devuelve la fecha actual en Perú en formato YYYY-MM-DD
 */
export function getHoyPeru(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE_PERU,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date()); // ej. "2026-12-22"
}

/**
 * Valida que una fecha (YYYY-MM-DD) no sea posterior a hoy en Perú
 */
export function esFechaFuturaEnPeru(fechaISO: string): boolean {
  return fechaISO > getHoyPeru();
}