import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Link } from 'react-router';
import { buttonVariants } from '@ringkits/ui/basic';

/** Assets, Markdown, anchors and external destinations remain native links. */
export const SiteLink = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<'a'>>(
  function SiteLink({ href = '', ...props }, ref) {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '');
    if (
      href.startsWith('/') &&
      !href.startsWith('//') &&
      !/\.(?:md|txt|json|zip)(?:[?#]|$)/.test(href) &&
      !props.download &&
      !props.target
    ) {
      const to = base && href.startsWith(`${base}/`) ? href.slice(base.length) : href;
      return <Link ref={ref} to={to} {...props} />;
    }
    return <a ref={ref} href={href} {...props} />;
  },
);

/** Navigation retains link semantics instead of Base UI button semantics. */
export function ActionLink({
  variant = 'default',
  size = 'default',
  className,
  ...props
}: ComponentPropsWithoutRef<'a'> & {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'xs' | 'sm' | 'lg' | 'xl';
}) {
  return (
    <SiteLink
      data-slot="button"
      data-rui-button=""
      data-size={size}
      data-variant={variant}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
