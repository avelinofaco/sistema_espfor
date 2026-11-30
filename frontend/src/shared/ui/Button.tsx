import type { ButtonHTMLAttributes } from "react"
export function Button({
  variant = "primary",
  busy = false,
  disabled,
  children,
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary"
  busy?: boolean
}) {
  return (
    <button
      {...props}
      type={type}
      className={`${variant === "primary" ? "primary-button" : "secondary-button"} ${className}`}
      disabled={disabled || busy}
      aria-busy={busy}
    >
      {busy ? "Aguarde…" : children}
    </button>
  )
}
