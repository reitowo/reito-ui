import type { ComponentProps } from 'react';

/** Serialization only: no visible control, interaction, or independent visual style. */
export function HiddenInput(props: Omit<ComponentProps<'input'>, 'type'>) {
  return <input {...props} type="hidden" />;
}

/** Browser file access is provided only through this shared, visually hidden control. */
export function FileInput(props: Omit<ComponentProps<'input'>, 'type' | 'className' | 'tabIndex'>) {
  return <input {...props} type="file" className="sr-only" tabIndex={-1} />;
}
