import { Separator as SeparatorPrimitive } from '@base-ui/react/separator';
import { mergeStateClassName } from '../lib/utils.js';

function Separator({ className, orientation = 'horizontal', ...props }: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={mergeStateClassName(
        className,
        'shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch',
      )}
      {...props}
    />
  );
}

export { Separator };
