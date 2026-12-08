import { useId, type ReactNode } from 'react';
import { LoaderCircle, UserRound } from 'lucide-react';
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '../primitives/avatar.js';
import { Button } from '../primitives/button.js';
import { cn } from '../lib/utils.js';

export type UserSize = 'sm' | 'default' | 'lg';
export type UserVariant = 'plain' | 'muted' | 'outline';
export type UserOrientation = 'horizontal' | 'vertical';
export type UserStatusTone = 'neutral' | 'success' | 'warning' | 'danger';

export interface UserAction {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'ghost' | 'outline' | 'destructive';
  onSelect: () => void;
}

export interface UserProps {
  name: ReactNode;
  description?: ReactNode;
  /** Replaces the avatar, or hides it when false. */
  avatar?: ReactNode;
  avatarSrc?: string;
  avatarAlt?: string;
  fallback?: ReactNode;
  status?: ReactNode;
  statusTone?: UserStatusTone;
  statusPlacement?: 'inline' | 'avatar';
  href?: string;
  target?: string;
  rel?: string;
  actions?: readonly UserAction[];
  actionsLabel?: string;
  showActionLabels?: boolean;
  size?: UserSize;
  variant?: UserVariant;
  orientation?: UserOrientation;
  disabled?: boolean;
  className?: string;
}

const statusToneClass: Record<UserStatusTone, string> = {
  neutral: 'bg-muted-foreground',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
};

const nameSize = {
  sm: 'text-xs',
  default: 'text-sm',
  lg: 'text-base',
};

function initials(value: ReactNode) {
  if (typeof value !== 'string') return <UserRound aria-hidden="true" className="size-3.5" />;
  const parts = value.trim().split(/\s+/u).filter(Boolean);
  if (!parts.length) return <UserRound aria-hidden="true" className="size-3.5" />;
  return parts
    .slice(0, 2)
    .map((part) => part.at(0) ?? '')
    .join('')
    .toLocaleUpperCase();
}

/** An identity row or card with an optional profile link and separate host actions. */
export function User({
  name,
  description,
  avatar,
  avatarSrc,
  avatarAlt,
  fallback,
  status,
  statusTone = 'neutral',
  statusPlacement = 'inline',
  href,
  target,
  rel,
  actions = [],
  actionsLabel = '用户操作',
  showActionLabels = false,
  size = 'default',
  variant = 'plain',
  orientation = 'horizontal',
  disabled = false,
  className,
}: UserProps) {
  const nameId = useId();
  const nameText = typeof name === 'string' ? name : undefined;
  const descriptionText = typeof description === 'string' ? description : undefined;
  const hasAvatar = avatar !== false;
  const hasStatus = status != null && status !== false && status !== '';
  const statusOnAvatar = hasStatus && hasAvatar && statusPlacement === 'avatar';
  const inlineStatus = hasStatus && !statusOnAvatar;
  const identityClassName = cn(
    'flex min-w-0 max-w-full flex-1 items-center gap-[var(--rui-content-gap-sm)] rounded-sm',
    orientation === 'vertical' && 'w-full flex-col items-start',
    size === 'sm' && 'gap-2',
    size === 'lg' && 'gap-[var(--rui-content-gap)]',
  );
  const identity = (
    <>
      {hasAvatar && (
        <div className="group/avatar relative shrink-0" data-size={size}>
          {avatar ?? (
            <Avatar size={size} role="img" aria-label={avatarAlt ?? nameText ?? '用户头像'}>
              {avatarSrc && <AvatarImage src={avatarSrc} alt="" />}
              <AvatarFallback>{fallback ?? initials(name)}</AvatarFallback>
            </Avatar>
          )}
          {statusOnAvatar && (
            <AvatarBadge
              data-slot="user-status-badge"
              title={typeof status === 'string' ? status : undefined}
              aria-hidden="true"
              className={statusToneClass[statusTone]}
            />
          )}
        </div>
      )}
      <div className="grid max-w-full min-w-0 flex-1 leading-tight">
        <div
          id={nameId}
          className={cn(
            'min-w-0 truncate font-medium text-foreground group-hover/identity:underline',
            nameSize[size],
          )}
          title={nameText}
        >
          {name}
        </div>
        {(description != null || inlineStatus) && (
          <div className="flex min-w-0 items-center gap-2 text-xs leading-tight text-muted-foreground">
            {description != null && (
              <span className="min-w-0 truncate" title={descriptionText}>
                {description}
              </span>
            )}
            {inlineStatus && (
              <span className="inline-flex shrink-0 items-center gap-1">
                <span
                  aria-hidden="true"
                  className={cn('size-2 rounded-full', statusToneClass[statusTone])}
                />
                <span>{status}</span>
              </span>
            )}
          </div>
        )}
        {statusOnAvatar && <span className="sr-only">{status}</span>}
      </div>
    </>
  );
  return (
    <div
      data-slot="user"
      data-size={size}
      data-variant={variant}
      data-orientation={orientation}
      aria-disabled={disabled || undefined}
      className={cn(
        'group/user flex min-w-0 gap-[var(--rui-content-gap-sm)] rounded-[var(--rui-radius-lg)] px-[var(--rui-cell-padding-x)] py-[var(--rui-cell-padding-y)] text-sm',
        orientation === 'vertical' ? 'flex-col items-start' : 'items-center',
        'data-[variant=muted]:bg-[var(--rui-hover)] data-[variant=outline]:border data-[variant=outline]:border-border',
        'aria-disabled:opacity-[var(--rui-opacity-disabled)]',
        className,
      )}
    >
      {href && !disabled ? (
        <a
          data-slot="user-identity"
          href={href}
          target={target}
          rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
          aria-labelledby={nameId}
          className={cn(
            identityClassName,
            'group/identity focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none',
          )}
        >
          {identity}
        </a>
      ) : (
        <div data-slot="user-identity" className={identityClassName}>
          {identity}
        </div>
      )}
      {actions.length > 0 && (
        <div
          role="group"
          aria-label={actionsLabel}
          className="flex shrink-0 items-center gap-[var(--rui-space-1)]"
        >
          {actions.map((action) => {
            const busy = Boolean(action.loading);
            return (
              <Button
                key={action.id}
                type="button"
                size={showActionLabels || !action.icon ? 'xs' : 'icon-xs'}
                variant={action.variant ?? 'ghost'}
                disabled={disabled || action.disabled || busy}
                aria-label={showActionLabels || !action.icon ? undefined : action.label}
                aria-busy={busy || undefined}
                title={action.label}
                onClick={action.onSelect}
              >
                {busy ? (
                  <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
                ) : (
                  action.icon
                )}
                {(showActionLabels || !action.icon) && action.label}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}
