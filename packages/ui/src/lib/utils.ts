import { cn as mergeClasses, type ClassValue } from 'cn';

type StaticClass = Exclude<ClassValue, object> | Record<string, unknown> | StaticClass[];

export const cn: (...classes: StaticClass[]) => string = mergeClasses;

/** Let the primitive resolve its current state before merging consumer classes. */
export function mergeStateClassName<State>(
  className: string | ((state: State) => string | undefined) | undefined,
  ...base: StaticClass[]
) {
  return typeof className === 'function'
    ? (state: State) => cn(...base, className(state))
    : cn(...base, className);
}
