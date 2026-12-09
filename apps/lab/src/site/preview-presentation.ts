import manifest from '../catalog-manifest.json';

export type PreviewLayout = 'wide' | 'control' | 'content';
export type PreviewCanvas = 'surface' | 'control' | 'screen';
const entries = new Map(manifest.entries.map((entry) => [entry.id, entry]));
const workSurfaces = new Set(['composition', 'dashboard', 'sidebar', 'date-picker']);
const contentPreviews = new Set([
  'file-upload',
  'form',
  'combobox',
  'user',
  'inline-edit',
  'key-value-editor',
  'order-list',
  'activity-timeline',
  'settings-section',
]);
const controls = new Set([
  'button',
  'button-group',
  'toggle',
  'toggle-group',
  'toolbar',
  'one-time-code',
  'input-otp',
  'badge',
  'checkbox',
  'switch',
  'radio-group',
  'spinner',
  'breadcrumb',
  'pagination',
  'kbd',
  'avatar',
  'rating',
  'knob',
]);

/** Keep interactive details and their decorative previews on one context definition. */
export function previewPresentation(id: string): {
  layout: PreviewLayout;
  canvas: PreviewCanvas;
} {
  const entry = entries.get(id);
  const control = entry?.category === 'buttons' || controls.has(id);
  const layout = control
    ? 'control'
    : contentPreviews.has(id)
      ? 'content'
      : entry?.collection === 'screens' ||
        entry?.collection === 'blocks' ||
        entry?.layer === 'complex' ||
        workSurfaces.has(id)
      ? 'wide'
      : 'content';
  return {
    layout,
    canvas: entry?.collection === 'screens' ? 'screen' : layout === 'wide' ? 'surface' : 'control',
  };
}
