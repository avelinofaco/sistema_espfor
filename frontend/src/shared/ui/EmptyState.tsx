import type { ReactNode } from "react"
export function EmptyState({
  title = "Nenhum registro encontrado",
  description,
  action,
}: {
  title?: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="my-4 rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center">
      <p className="font-semibold">{title}</p>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      {action}
    </div>
  )
}
