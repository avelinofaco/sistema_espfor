import { Icon } from "@/shared/ui/Icon"
import type { IconName } from "@/shared/types"

const stats: {
  value: string
  label: string
  icon: IconName
  color: "orange" | "teal" | "blue"
}[] = [
  { value: "92%", label: "Minha frequência", icon: "check", color: "teal" },
  { value: "02", label: "Certificados", icon: "certificate", color: "blue" },
]

export function StudentStats({ courseCount }: { courseCount: number }) {
  const cards: typeof stats = [
    {
      value: String(courseCount).padStart(2, "0"),
      label: "Meus cursos",
      icon: "book",
      color: "orange",
    },
    ...stats,
  ]

  return (
    <section className="mt-8 grid gap-5 md:grid-cols-3">
      {cards.map(({ value, label, icon, color }) => (
        <article
          key={label}
          className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
        >
          <span
            className={`card-icon ${
              color === "orange"
                ? "bg-orange-soft text-brand-orange"
                : color === "teal"
                  ? "bg-teal-soft text-brand-teal"
                  : "bg-blue-soft text-brand-blue"
            }`}
          >
            <Icon name={icon} />
          </span>
          <div>
            <div className="text-2xl font-extrabold">{value}</div>
            <div className="mt-1 text-xs font-semibold text-muted">{label}</div>
          </div>
        </article>
      ))}
    </section>
  )
}
