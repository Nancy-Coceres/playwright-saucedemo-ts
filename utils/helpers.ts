/**
 * Convierte un valor pasado como parámetro en un booleano.
 * Acepta como verdaderos: true, "sí", "si", "s", "yes", "y", "true", "1"
 * (sin importar mayúsculas, espacios o tildes).
 * Cualquier otro valor (vacío, null, undefined, "no", "false", "0") devuelve false.
 */
export function parseBooleanFlag(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (value === null || value === undefined) return false;

  const normalized = String(value)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // Quita tildes ("sí" -> "si")

  return ['si', 's', 'yes', 'y', 'true', '1'].includes(normalized);
}

/**
 * Convierte un string de tags separado por espacios (ej. "smoke e2e")
 * en un array de tags con formato de Playwright (ej. ['@smoke', '@e2e']).
 * Si el valor está vacío o es nulo/indefinido, devuelve [].
 */
export function parseTags(value: unknown): string[] {
  if (value === null || value === undefined) return [];

  return String(value)
    .split(/\s+/)
    .filter(Boolean)
    .map((tag) => (tag.startsWith('@') ? tag : `@${tag}`));
}