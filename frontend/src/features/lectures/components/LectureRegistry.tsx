import type { Lecture } from "@/shared/types"

function formatLectureRegistryDate(value: string) {
  const [year, month, day] = value.split("-")
  return year && month && day ? `${day}/${month}/${year}` : value
}

export function LectureRegistry({ lectures }: { lectures: Lecture[] }) {
  return (
    <section className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-3">
        <h2 className="text-base font-extrabold text-ink">Registros</h2>
        <span className="text-xs text-muted">
          {lectures.length} {lectures.length === 1 ? "registro" : "registros"}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed min-w-[600px] text-left text-xs">
          <colgroup>
            <col className="w-[26%]" />
            <col className="w-[16%]" />
            <col className="w-[16%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
          </colgroup>
          <thead>
            <tr className="bg-slate-100 text-slate-600">
              <th className="px-2 py-2 font-semibold">Palestra</th>
              <th className="px-2 py-2 font-semibold">Data</th>
              <th className="px-2 py-2 font-semibold">Palestrante</th>
              <th className="px-2 py-2 font-semibold">Inscritos</th>
              <th className="px-2 py-2 font-semibold">Situação</th>
              <th className="py-2 pl-2 pr-4 text-left font-semibold">Ação</th>
            </tr>
          </thead>
          <tbody>
            {lectures.map((lecture) => {
              const enrolled = lecture.participants.filter(
                (participant) => participant.role === "Aluno",
              ).length
              return (
                <tr key={lecture.id} className="border-t border-slate-200">
                  <td className="px-2 py-2">
                    <span className="block truncate font-normal text-ink" title={lecture.title}>
                      {lecture.title}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-2 py-2 text-muted">
                    {formatLectureRegistryDate(lecture.date)}
                  </td>
                  <td className="px-2 py-2">
                    <span className="block truncate text-muted" title={lecture.speaker}>
                      {lecture.speaker}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-2 py-2 text-muted">
                    {String(enrolled).padStart(2, "0")}/{lecture.capacity}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-bold ${
                        !lecture.attendanceOpen
                          ? "bg-teal-soft text-teal-dark"
                          : "bg-orange-soft text-orange-dark"
                      }`}
                    >
                      {!lecture.attendanceOpen ? "Aberta" : "Rascunho"}
                    </span>
                  </td>
                  <td className="py-2 pl-2 pr-4 text-left">
                    <button
                      type="button"
                      className="text-xs font-extrabold text-brand-teal underline decoration-brand-teal/40 underline-offset-4"
                    >
                      Gerenciar
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
