const ENTERO_POSITIVO_REGEX = /^[1-9]\d*$/;

/**
 * Parsea un valor proveniente de query/params y devuelve un entero positivo seguro,
 * o null si el valor no cumple el formato esperado.
 */
export function parsearEnteroPositivo(valor: unknown): number | null {
  if (typeof valor !== 'string' || !ENTERO_POSITIVO_REGEX.test(valor.trim())) {
    return null;
  }
  const numero = Number(valor.trim());
  return Number.isSafeInteger(numero) && numero >= 1 ? numero : null;
}
