import {
  disabledClassName,
  focusRingClassName,
  hoverSurfaceClassName,
  interactiveItemTransitionClassName,
  popupSurfaceClassName,
} from '../recipes/index.js';
import { ThemePortalScope } from '../theme.js';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu';
import { cva } from 'class-variance-authority';
import { cn, mergeStateClassName } from '../lib/utils.js';
import { ChevronDownIcon } from 'lucide-react';

function NavigationMenu({
  align = 'start',
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Root.Props & Pick<NavigationMenuPrimitive.Positioner.Props, 'align'>) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      className={mergeStateClassName(
        className,
        'group/navigation-menu relative flex max-w-max flex-1 items-center justify-center',
      )}
      {...props}
    >
      {children}
      <NavigationMenuPositioner align={align} />
    </NavigationMenuPrimitive.Root>
  );
}

function NavigationMenuList({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={mergeStateClassName(
        className,
        'group flex flex-1 list-none items-center justify-center gap-0',
      )}
      {...props}
    />
  );
}

function NavigationMenuItem({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Item>) {
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      className={mergeStateClassName(className, 'relative')}
      {...props}
    />
  );
}

const navigationMenuTriggerStyle = cva([
  // Layout
  'group/navigation-menu-trigger inline-flex h-[var(--rui-control-height-lg)] w-max items-center justify-center',
  // Surface
  'rounded-control',
  // Spacing
  'px-2.5 py-1.5',
  // Typography
  'text-sm font-medium',
  // Motion
  interactiveItemTransitionClassName,
  // Surface
  'outline-none',
  // Pointer interaction
  hoverSurfaceClassName,
  // Keyboard focus
  focusRingClassName,
  'focus:bg-[var(--rui-hover)] focus-visible:outline-1',
  // Disabled state
  disabledClassName,
  // Component state
  'data-popup-open:bg-[var(--rui-active)] data-open:bg-[var(--rui-active)]',
]);

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Trigger.Props) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={mergeStateClassName(className, navigationMenuTriggerStyle(), 'group')}
      {...props}
    >
      {children}{' '}
      <ChevronDownIcon
        className="relative top-px ml-1 size-3 transition duration-[var(--rui-duration-normal)] group-data-popup-open/navigation-menu-trigger:rotate-180 group-data-open/navigation-menu-trigger:rotate-180"
        aria-hidden="true"
      />
    </NavigationMenuPrimitive.Trigger>
  );
}

function NavigationMenuContent({ className, ...props }: NavigationMenuPrimitive.Content.Props) {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={mergeStateClassName(className, [
        // Component state
        'data-ending-style:data-activation-direction=left:translate-x-[50%] data-ending-style:data-activation-direction=right:translate-x-[-50%] data-starting-style:data-activation-direction=left:translate-x-[-50%]',
        'data-starting-style:data-activation-direction=right:translate-x-[50%]',
        // Layout
        'h-full w-auto',
        // Spacing
        'px-[var(--rui-component-menu-popup-padding-x)] py-[var(--rui-component-menu-popup-padding-y)]',
        // Motion
        'transition-[opacity,transform,translate] duration-[var(--rui-duration-normal)] ease-[var(--rui-ease)]',
        // Component state
        'group-data-[viewport=false]/navigation-menu:rounded-[var(--rui-component-menu-popup-radius)] group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-popover-foreground',
        'group-data-[viewport=false]/navigation-menu:shadow-[var(--rui-floating-elevation)] group-data-[viewport=false]/navigation-menu:ring-1 group-data-[viewport=false]/navigation-menu:ring-[color:var(--rui-surface-floating-edge)]',
        'group-data-[viewport=false]/navigation-menu:duration-[var(--rui-duration-normal)] data-ending-style:opacity-0 data-starting-style:opacity-0 data-[motion=from-end]:slide-in-from-right-52',
        'data-[motion=from-start]:slide-in-from-left-52 data-[motion=to-end]:slide-out-to-right-52 data-[motion=to-start]:slide-out-to-left-52 data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in',
        'data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out',
        // Keyboard focus
        '**:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none',
        // Component state
        'group-data-[viewport=false]/navigation-menu:data-open:animate-in group-data-[viewport=false]/navigation-menu:data-open:fade-in-0 group-data-[viewport=false]/navigation-menu:data-open:zoom-in-95',
        'group-data-[viewport=false]/navigation-menu:data-closed:animate-out group-data-[viewport=false]/navigation-menu:data-closed:fade-out-0 group-data-[viewport=false]/navigation-menu:data-closed:zoom-out-95',
      ])}
      {...props}
    />
  );
}

function NavigationMenuPositioner({
  className,
  side = 'bottom',
  sideOffset = tokenMetrics['space-2'],
  align = 'start',
  alignOffset = 0,
  ...props
}: NavigationMenuPrimitive.Positioner.Props) {
  return (
    <NavigationMenuPrimitive.Portal>
      <ThemePortalScope>
        <NavigationMenuPrimitive.Positioner
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          className={mergeStateClassName(className, [
            // Layout
            'isolate z-[var(--rui-z-popover)] h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)',
            // Motion
            'transition-[top,left,right,bottom] duration-[var(--rui-duration-normal)] ease-[var(--rui-ease)]',
            // Component state
            'data-instant:transition-none data-[side=bottom]:before:-top-2.5 data-[side=bottom]:before:right-0 data-[side=bottom]:before:left-0',
          ])}
          {...props}
        >
          <NavigationMenuPrimitive.Popup
            className={cn([
              // Component state
              'data-[ending-style]:ease-[var(--rui-ease)]',
              // Layout
              'xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin)',
              // Surface
              'rounded-[var(--rui-component-menu-popup-radius)] bg-popover',
              // Typography
              'text-popover-foreground',
              // Surface
              popupSurfaceClassName,
              // Motion
              'transition-[opacity,transform,width,height,scale,translate] duration-[var(--rui-duration-normal)] ease-[var(--rui-ease)]',
              // Surface
              'outline-none',
              // Component state
              'data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-[var(--rui-duration-normal)] data-starting-style:scale-90 data-starting-style:opacity-0',
            ])}
          >
            <NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden rounded-[inherit]" />
          </NavigationMenuPrimitive.Popup>
        </NavigationMenuPrimitive.Positioner>
      </ThemePortalScope>
    </NavigationMenuPrimitive.Portal>
  );
}

function NavigationMenuLink({ className, ...props }: NavigationMenuPrimitive.Link.Props) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={mergeStateClassName(className, [
        // Layout
        'flex items-center',
        // Spacing
        'gap-2',
        // Surface
        'rounded-control',
        // Spacing
        'p-2',
        // Typography
        'text-sm',
        // Motion
        interactiveItemTransitionClassName,
        // Surface
        'outline-none',
        // Pointer interaction
        hoverSurfaceClassName,
        // Keyboard focus
        focusRingClassName,
        'focus:bg-[var(--rui-hover)] focus-visible:outline-1',
        // Component state
        'in-data-[slot=navigation-menu-content]:rounded-[var(--rui-component-menu-item-radius)] data-active:bg-[var(--rui-active)]',
        // Child and composition rules
        "[&_svg:not([class*='size-'])]:size-4",
      ])}
      {...props}
    />
  );
}

function NavigationMenuIndicator({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Icon>) {
  return (
    <NavigationMenuPrimitive.Icon
      data-slot="navigation-menu-indicator"
      className={mergeStateClassName(
        className,
        'top-full z-1 flex h-1.5 items-end justify-center overflow-hidden data-[state=hidden]:animate-out data-[state=hidden]:fade-out data-[state=visible]:animate-in data-[state=visible]:fade-in',
      )}
      {...props}
    >
      <div className="relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm bg-border" />
    </NavigationMenuPrimitive.Icon>
  );
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuPositioner,
};
