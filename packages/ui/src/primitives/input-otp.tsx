'use client';

import { fieldStateClassName } from '../recipes/index.js';
import * as React from 'react';
import { cn } from '../lib/utils.js';
import { OTPInput, OTPInputContext, REGEXP_ONLY_DIGITS } from 'input-otp';
import { MinusIcon } from 'lucide-react';

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string;
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        'cn-input-otp flex items-center has-disabled:opacity-[var(--rui-opacity-disabled)]',
        containerClassName,
      )}
      spellCheck={false}
      className={cn('disabled:cursor-not-allowed', className)}
      {...props}
    />
  );
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn('flex items-center gap-1.5 rui-validation', className)}
      {...props}
    />
  );
}

function InputOTPSlot({
  index,
  mask = false,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  index: number;
  mask?: boolean;
}) {
  const inputOTPContext = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        [
          // Layout
          'relative flex size-[var(--rui-control-height)] items-center justify-center',
          // Surface
          'rounded-[var(--rui-component-input-radius)] border',
          fieldStateClassName,
          // Typography
          'font-mono text-base tabular-nums',
          // Surface
          'outline-none',
          // Layout
          'in-[.cn-input-otp:has(input[aria-invalid=true])]:border-destructive',
          // Validation state
          'rui-validation',
          // Component state
          'data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-[length:var(--rui-outline-width)] data-[active=true]:ring-ring/50',
          // Validation state
        ],
        className,
      )}
      {...props}
    >
      {char && mask ? '•' : char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-4 w-px motion-safe:animate-caret-blink bg-foreground" />
        </div>
      )}
    </div>
  );
}

function InputOTPSeparator({ ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="input-otp-separator"
      className="flex items-center [&_svg:not([class*='size-'])]:size-4"
      role="separator"
      {...props}
    >
      <MinusIcon />
    </div>
  );
}

export type InputOtpProps = Omit<
  React.ComponentProps<typeof OTPInput>,
  'maxLength' | 'render' | 'children'
> & {
  length?: number;
  integerOnly?: boolean;
  mask?: boolean;
  invalid?: boolean;
};
export function InputOtp({
  length = 6,
  integerOnly = false,
  mask = false,
  invalid,
  pattern,
  inputMode,
  ...props
}: InputOtpProps) {
  const count = Number.isFinite(length) ? Math.max(1, Math.trunc(length)) : 6;
  return (
    <InputOTP
      {...props}
      maxLength={count}
      type={mask ? 'password' : props.type}
      aria-invalid={invalid ?? props['aria-invalid']}
      inputMode={integerOnly ? 'numeric' : inputMode}
      pattern={integerOnly ? REGEXP_ONLY_DIGITS : pattern}
    >
      <InputOTPGroup>
        {Array.from({ length: count }, (_, index) => (
          <InputOTPSlot key={index} index={index} mask={mask} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}
export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
