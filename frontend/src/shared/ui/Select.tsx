import { useId, type SelectHTMLAttributes } from "react"
export function Select({
  label,
  error,
  id,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string }) {
  const generated = useId()
  const fieldId = id ?? generated
  return (
    <div>
      <label className="field-label" htmlFor={fieldId}>
        {label}
      </label>
      <select
        {...props}
        id={fieldId}
        className={`standalone-input ${props.className ?? ""}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : props["aria-describedby"]}
      >
        {children}
      </select>
      {error && (
        <p className="mt-1 text-sm text-red-800" id={`${fieldId}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
