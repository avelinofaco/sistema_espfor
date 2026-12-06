import { readDemo } from "@/mocks/legacyData"
import { getMockMode } from "@/mocks/storage/scenario"
import { visibleRegistrationRequests } from "@/features/users/registrationReview"
import { enrollmentIsOpen } from "../legacyHelpers"
import { PageHeading } from "@/shared/ui/PageHeading"
import { Icon } from "@/shared/ui/Icon"
import type { DashboardView, IconName } from "@/shared/types"

export function VisaoGeralCoordenador({
  onNavigate,
}: {
  onNavigate: (view: DashboardView) => void
}) {
  const mode = getMockMode()
  const data = readDemo()
  const empty = mode === "empty"
  const students = new Set(data.studentData.map(([, , email]) => email.trim().toLowerCase()))
  for (const row of data.mockRegistrationRequests) {
    if (row.profile === "Aluno" && row.status === "Aprovado")
      students.add(row.email.trim().toLowerCase())
  }
  const pending = visibleRegistrationRequests("Coordenador", data.mockRegistrationRequests).filter(
    (row) => row.status === "Pendente",
  ).length
  const metrics: { label: string; count: number; icon: IconName; view?: DashboardView }[] = [
    { label: "Projetos", count: data.projectData.length, icon: "folder", view: "projects" },
    { label: "Cursos", count: data.courseData.length, icon: "book", view: "courses" },
    { label: "Turmas", count: data.classData.length, icon: "users", view: "classes" },
    { label: "Alunos", count: students.size, icon: "students" },
    { label: "Cadastros pendentes", count: pending, icon: "user", view: "students" },
  ]
  const tasks: { label: string; count: number; view: DashboardView; action: string }[] = [
    {
      label: "Cadastros aguardando análise",
      count: pending,
      view: "students",
      action: "Analisar cadastros",
    },
    {
      label: "Documentos de identificação pendentes",
      count: data.mockUploadedDocuments.filter((row) => row.status === "Pendente").length,
      view: "documents",
      action: "Validar documentos",
    },
    {
      label: "Cursos com inscrições abertas",
      count: data.courseData.filter((row) => enrollmentIsOpen(row.id)).length,
      view: "courses",
      action: "Ver cursos",
    },
  ]
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Coordenação"
        title="Visão geral da coordenação"
        description="Acompanhe a gestão acadêmica e as pendências."
        action={null}
      />
      {mode === "error" ? (
        <p role="alert" className="mt-6 rounded-xl bg-orange-soft p-4">
          Falha ao consultar os dados. Confira o cenário em Meu perfil.
        </p>
      ) : (
        <>
          <section
            aria-label="Indicadores acadêmicos"
            className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
          >
            {metrics.map(({ label, count, icon, view }) => {
              const content = (
                <>
                  <span className="card-icon bg-teal-soft text-brand-teal">
                    <Icon name={icon} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-2xl font-extrabold">{empty ? 0 : count}</span>
                    <span className="text-xs font-semibold text-muted">{label}</span>
                  </span>
                </>
              )
              const style =
                "flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card"
              return view ? (
                <button
                  key={label}
                  className={style + " hover:border-brand-teal"}
                  onClick={() => onNavigate(view)}
                >
                  {content}
                  <Icon name="chevron" className="size-4 shrink-0 text-muted" />
                </button>
              ) : (
                <div key={label} className={style}>
                  {content}
                </div>
              )
            })}
          </section>
          {(empty || metrics.every((row) => row.count === 0)) && (
            <p role="status" className="mt-5 text-sm text-muted">
              Ainda não há registros acadêmicos para exibir.
            </p>
          )}
          <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
            <h2 className="text-lg font-extrabold">Acompanhamento acadêmico</h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {tasks.map((row) => (
                <li key={row.view} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="min-w-40 flex-1 text-sm">{row.label}</span>
                  <strong className="px-2 tabular-nums">{empty ? 0 : row.count}</strong>
                  <button className="secondary-button" onClick={() => onNavigate(row.view)}>
                    {row.action}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
