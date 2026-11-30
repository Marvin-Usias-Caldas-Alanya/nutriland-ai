import type { InputHTMLAttributes, ReactNode } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function TextField({ label, error, id, ...props }: TextFieldProps) {
  const fieldId = id ?? props.name;
  return (
    <div className="grid gap-1">
      <label htmlFor={fieldId} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-ring"
        {...props}
      />
      {error ? (
        <p id={`${fieldId}-error`} className="text-sm text-primary">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function FormMessage({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="text-sm">
      {children}
    </p>
  );
}
