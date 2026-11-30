import type { ReactNode } from "react"
export function Toast({
  children,
  kind = "success",
}: {
  children: ReactNode
  kind?: "success" | "error"
}) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`my-3 rounded-xl border p-3 text-sm ${kind === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-teal-200 bg-teal-soft text-teal-dark"}`}
    >
      {children}
    </div>
  )
}
