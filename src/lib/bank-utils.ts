export function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

/**
 * Formatea un número de cuenta (o teléfono Yape) con guiones
 * según el código de entidad bancaria en Perú.
 */
export function formatearNumeroCuenta(valor: string, codigoBanco?: string): string {
  const digits = soloDigitos(valor);
  const code = (codigoBanco ?? '').toUpperCase();

  if (code === 'YAPE') {
    // Celular peruano: 999 999 999 (9 dígitos)
    return digits.slice(0, 9);
  }

  if (code === 'BCP') {
    // BCP ahorro: 14 dígitos -> XXX-XXXXXXXX-X-XX (ej. 191-12345678-0-12)
    const d = digits.slice(0, 14);
    const p1 = d.slice(0, 3);
    const p2 = d.slice(3, 11);
    const p3 = d.slice(11, 12);
    const p4 = d.slice(12, 14);
    return [p1, p2, p3, p4].filter(Boolean).join('-');
  }

  if (code === 'IBK') {
    // Interbank: 13 dígitos -> XXX-XXXXXXXXXX
    const d = digits.slice(0, 13);
    if (d.length <= 3) return d;
    return `${d.slice(0, 3)}-${d.slice(3)}`;
  }

  if (code === 'BBVA') {
    // BBVA: 18 dígitos -> XXXX-XXXX-XXXXXXXXXX
    const d = digits.slice(0, 18);
    const p1 = d.slice(0, 4);
    const p2 = d.slice(4, 8);
    const p3 = d.slice(8, 18);
    return [p1, p2, p3].filter(Boolean).join('-');
  }

  if (code === 'SCOTIA') {
    // Scotiabank: 10 dígitos -> XXX-XXXXXXX
    const d = digits.slice(0, 10);
    if (d.length <= 3) return d;
    return `${d.slice(0, 3)}-${d.slice(3)}`;
  }

  if (code === 'BN') {
    // Banco de la Nación: 11 dígitos -> XX-XXX-XXXXXX
    const d = digits.slice(0, 11);
    const p1 = d.slice(0, 2);
    const p2 = d.slice(2, 5);
    const p3 = d.slice(5, 11);
    return [p1, p2, p3].filter(Boolean).join('-');
  }

  return digits.slice(0, 20);
}

export function getPlaceholderCuenta(codigoBanco?: string): string {
  switch ((codigoBanco ?? '').toUpperCase()) {
    case 'BCP':
      return 'Ej. 191-12345678-0-12';
    case 'IBK':
      return 'Ej. 898-1234567890';
    case 'BBVA':
      return 'Ej. 0011-0123-0200123456';
    case 'SCOTIA':
      return 'Ej. 000-1234567';
    case 'BN':
      return 'Ej. 04-123-456789';
    case 'YAPE':
      return 'No requiere N.º de cuenta';
    default:
      return 'Ej. 191-12345678-0-12';
  }
}