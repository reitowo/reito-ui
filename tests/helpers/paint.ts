export function srgb(value: string): number[] {
  const numbers = value.match(/[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)?.map(Number);
  if (!numbers || numbers.length < 3) throw new Error(`Unsupported computed color: ${value}`);
  const scale = value.startsWith('color(srgb ') ? 1 : 255;
  return [...numbers.slice(0, 3).map((channel) => channel / scale), numbers[3] ?? 1];
}

export function hasPaintedShadow(value: string): boolean {
  if (value === 'none') return false;
  const colors = [...value.matchAll(/(?:rgba?\([^)]*\)|color\(srgb [^)]*\))/g)];
  if (!colors.length) throw new Error(`Unsupported shadow: ${value}`);
  return colors.some(([color]) => srgb(color)[3] > 0);
}
