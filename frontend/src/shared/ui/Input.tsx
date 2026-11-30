import { useId, type InputHTMLAttributes } from "react"
export function Input({
  label,
  error,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const generated = useId()
  const fieldId = id ?? generated
  return (
    <div>
      <label className="field-label" htmlFor={fieldId}>
        {label}
      </label>
      <input
        {...props}
        id={fieldId}
        className={`standalone-input ${props.className ?? ""}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : props["aria-describedby"]}
      />
      {error && (
        <p className="mt-1 text-sm text-red-800" id={`${fieldId}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
