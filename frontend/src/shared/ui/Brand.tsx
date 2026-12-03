import { useContext } from "react"
import { InstitutionalBrandContext } from "./InstitutionalBrandContext"

export function Brand({ compact = false }: { compact?: boolean }) {
  const { name, acronym, logo } = useContext(InstitutionalBrandContext)
  return (
    <div className="flex min-w-0 items-center gap-3">
      {logo ? (
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1">
          <img src={logo} alt={`Logo de ${name}`} className="h-full w-full object-contain" />
        </div>
      ) : (
        <div className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-orange text-white shadow-brand">
          <div className="absolute -right-1 -top-1 size-4 rounded-full border-2 border-white bg-brand-teal" />
          <span className="text-lg font-extrabold tracking-tight">EF</span>
        </div>
      )}
      {!compact && (
        <div className="min-w-0 flex-1">
          <div className="break-words text-sm font-extrabold leading-tight tracking-tight text-ink [overflow-wrap:anywhere]">
            {acronym}
          </div>
          <div className="mt-0.5 break-words text-xs font-bold uppercase leading-tight tracking-[0.08em] text-muted [overflow-wrap:anywhere]">
            {name}
          </div>
        </div>
      )}
    </div>
  )
}
