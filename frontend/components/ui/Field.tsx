import type { ComponentProps, ReactNode } from "react";
import { ChevronDown, CircleAlert, type LucideIcon } from "lucide-react";

const CONTROL_BASE =
  "h-12 w-full rounded-xl border bg-surface text-[15px] text-ink shadow-[0_1px_2px_rgb(32_56_46/0.05)] outline-none transition duration-150 placeholder:text-muted focus:ring-4";

function stateClasses(hasError: boolean): string {
  return hasError
    ? "border-danger/50 focus:border-danger focus:ring-danger/15"
    : "border-line hover:border-line-strong focus:border-accent focus:ring-accent/20";
}

interface FieldShellProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

function FieldShell({ id, label, error, hint, children }: FieldShellProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-ink-strong">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-[12.5px] font-medium leading-snug text-danger">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[12.5px] leading-snug text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, error?: string, hint?: string): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

interface TextFieldProps extends Omit<ComponentProps<"input">, "id"> {
  id: string;
  label: string;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
  /** Optional control inside the right edge, for example a show/hide toggle. */
  trailing?: ReactNode;
}

export function TextField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  trailing,
  className = "",
  ...inputProps
}: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <div className="group relative">
        {Icon ? (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted transition-colors group-focus-within:text-brand"
            aria-hidden
          />
        ) : null}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={`${CONTROL_BASE} ${stateClasses(Boolean(error))} ${
            Icon ? "pl-11" : "pl-4"
          } ${trailing ? "pr-12" : "pr-4"} ${className}`}
          {...inputProps}
        />
        {trailing ? (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</div>
        ) : null}
      </div>
    </FieldShell>
  );
}

interface SelectFieldProps extends Omit<ComponentProps<"select">, "id"> {
  id: string;
  label: string;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
  options: readonly { value: string; label: string }[];
}

export function SelectField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  options,
  className = "",
  ...selectProps
}: SelectFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <div className="group relative">
        {Icon ? (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted transition-colors group-focus-within:text-brand"
            aria-hidden
          />
        ) : null}
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={`${CONTROL_BASE} ${stateClasses(Boolean(error))} cursor-pointer appearance-none ${
            Icon ? "pl-11" : "pl-4"
          } pr-10 ${className}`}
          {...selectProps}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
      </div>
    </FieldShell>
  );
}
