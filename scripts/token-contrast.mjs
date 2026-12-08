/** Resolve a color in the same mode as live theme aliases, including component slots. */
export function tokenColor(data, token, mode, seen = new Set()) {
  if (typeof token?.$value === 'string') {
    const path = token.$value.slice(1, -1).replace(/^themes\.(dark|light)\./, `themes.${mode}.`);
    if (seen.has(path)) throw new Error(`Cyclic contrast color: ${path}`);
    const next = path.split('.').reduce((value, key) => value?.[key], data);
    return tokenColor(data, next, mode, new Set([...seen, path]));
  }
  const value = token?.$value;
  if (value?.colorSpace !== 'srgb' || value.components?.length !== 3) {
    throw new Error('Contrast checks require sRGB color tokens');
  }
  return [...value.components, value.alpha ?? 1];
}

export function composite(foreground, background) {
  const alpha = foreground[3] + background[3] * (1 - foreground[3]);
  if (!alpha) return [0, 0, 0, 0];
  return [
    ...foreground
      .slice(0, 3)
      .map(
        (channel, index) =>
          (channel * foreground[3] + background[index] * background[3] * (1 - foreground[3])) /
          alpha,
      ),
    alpha,
  ];
}

const luminance = (color) =>
  color
    .slice(0, 3)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);

export function contrastRatio(foreground, background, underlay = [1, 1, 1, 1]) {
  const paintedBackground = composite(background, underlay);
  const values = [
    luminance(composite(foreground, paintedBackground)),
    luminance(paintedBackground),
  ].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
