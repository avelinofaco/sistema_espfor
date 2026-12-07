import type { Lecture } from "@/shared/types"

export function LectureStats({ lectures }: { lectures: Lecture[] }) {
  const openRegistrations = lectures.filter((lecture) => !lecture.attendanceOpen).length
  const enrolled = lectures.reduce(
    (total, lecture) =>
      total + lecture.participants.filter((participant) => participant.role === "Aluno").length,
    0,
  )

  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-3">
      {[
        {
          label: "Palestras",
          value: lectures.length,
          accent: "border-t-brand-orange",
        },
        {
          label: "Inscrições abertas",
          value: openRegistrations,
          accent: "border-t-brand-teal",
        },
        {
          label: "Inscritos",
          value: enrolled,
          accent: "border-t-brand-orange",
        },
      ].map((card) => (
        <div
          key={card.label}
          className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 ${card.accent} border-t-2`}
        >
          <p className="text-sm font-medium text-ink">{card.label}</p>
          <p className="mt-1 text-2xl font-extrabold leading-none text-ink">{card.value}</p>
        </div>
      ))}
    </div>
  )
}
