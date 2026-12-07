import { Icon } from "@/shared/ui/Icon"
import type { DashboardView } from "@/shared/types"

type EnrolledCourse = {
  id: number
  course: string
}

export function StudentCoursesOverview({
  enrolledCourses,
  onNavigate,
}: {
  enrolledCourses: EnrolledCourse[]
  onNavigate: (view: DashboardView) => void
}) {
  return (
    <section className="mt-7 grid gap-6 xl:grid-cols-[1.45fr_0.75fr]">
      <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-7">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">Cursos em que estou inscrito</h2>
            <p className="mt-1 text-xs text-muted">Inscrições aprovadas pela Secretaria</p>
          </div>
          <button
            onClick={() => onNavigate("courses")}
            className="text-xs font-extrabold text-brand-teal"
          >
            Ver todos
          </button>
        </div>
        <div className="mt-6 space-y-3">
          {enrolledCourses.length ? (
            enrolledCourses.map((request) => (
              <div
                key={request.id}
                className="flex items-center gap-4 rounded-2xl bg-brand-orange p-5 text-white"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-teal">
                  <Icon name="book" />
                </span>
                <div className="flex-1">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#f3e5ce]">
                    Inscrição confirmada
                  </div>
                  <h3 className="mt-1 text-sm font-extrabold">{request.course}</h3>
                </div>
                <button
                  onClick={() => onNavigate("courses")}
                  className="flex size-10 items-center justify-center rounded-xl bg-brand-teal"
                >
                  <Icon name="arrow" />
                </button>
              </div>
            ))
          ) : (
            <div className="rounded-2xl bg-slate-50 p-6 text-center text-xs text-muted">
              Você ainda não possui inscrições aprovadas.
            </div>
          )}
        </div>
        <div className="mt-5 rounded-2xl bg-blue-soft p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="text-xs font-extrabold text-brand-blue">
                Mantenha seus dados atualizados
              </div>
              <p className="mt-1 text-xs text-ink/65">
                Garanta a validade dos seus certificados e declarações.
              </p>
            </div>
            <button
              onClick={() => onNavigate("settings")}
              className="text-xs font-extrabold text-brand-blue"
            >
              Atualizar agora
            </button>
          </div>
        </div>
      </article>

      <aside className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-base font-extrabold">Acesso rápido</h2>
          <div className="mt-5 space-y-3">
            <button onClick={() => onNavigate("documents")} className="quick-link">
              <span className="card-icon bg-orange-soft text-brand-orange">
                <Icon name="certificate" />
              </span>
              <span className="text-left text-xs font-extrabold">Emitir certificado</span>
              <Icon name="chevron" className="ml-auto size-4" />
            </button>
            <button onClick={() => onNavigate("documents")} className="quick-link">
              <span className="card-icon bg-teal-soft text-brand-teal">
                <Icon name="document" />
              </span>
              <span className="text-left text-xs font-extrabold">Emitir declaração</span>
              <Icon name="chevron" className="ml-auto size-4" />
            </button>
          </div>
        </div>
      </aside>
    </section>
  )
}
