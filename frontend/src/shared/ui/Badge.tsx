import type { ReactNode } from "react"
export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "success" | "warning" | "error"
  children: ReactNode
}) {
  const styles = {
    neutral: "bg-slate-100 text-slate-800",
    success: "bg-teal-soft text-teal-dark",
    warning: "bg-orange-soft text-orange-dark",
    error: "bg-red-100 text-red-800",
  }
  return <span className={`badge ${styles[tone]}`}>{children}</span>
}
