import { FormEvent, useState } from "react"
import { Icon } from "@/shared/ui/Icon"
import { PageHeading } from "@/shared/ui/PageHeading"
import {
  mockRegistrationRequests,
  projectData,
  courseData,
  mockEnrollmentRequests,
  mockUserNotifications,
  mockEmailNotifications,
  mockLectures,
  mockLectureMaterials,
  mockMaterials,
  studentData,
  classData,
  mockAuditLogs,
} from "@/mocks/legacyData"
import { IconName, LectureMaterial, Profile, RegistrationStatus, SessionUser } from "@/shared/types"
import {
  mockCpfForUser,
  downloadDocument,
  downloadExport,
  formatLectureDate,
} from "@/features/overview/legacyHelpers"

export function ManagementReportsPage() {
  const [startInput, setStartInput] = useState("2024-01-01")
  const [endInput, setEndInput] = useState("2026-12-31")
  const [period, setPeriod] = useState({
    start: "2024-01-01",
    end: "2026-12-31",
  })
  const [exportOpen, setExportOpen] = useState(false)
  const activities = [
    ...courseData.map((course) => ({
      name: course.title,
      type: "Curso",
      start: course.start,
      end: course.end,
      participants: course.students,
      status: course.status,
    })),
    ...mockLectures.map((lecture) => ({
      name: lecture.title,
      type: "Palestra",
      start: lecture.date,
      end: lecture.date,
      participants: lecture.participants.filter((participant) => participant.role === "Aluno")
        .length,
      status: lecture.certificatesIssued ? "Concluída" : "Programada",
    })),
  ].filter((activity) => activity.end >= period.start && activity.start <= period.end)
  const activeCourses = courseData.filter(
    (course) =>
      course.status === "Ativo" && course.end >= period.start && course.start <= period.end,
  ).length
  const lecturesInPeriod = mockLectures.filter(
    (lecture) => lecture.date >= period.start && lecture.date <= period.end,
  ).length
  const enrolledStudents = new Set([
    ...studentData.map(([name]) => name),
    ...mockEnrollmentRequests
      .filter((request) => request.status === "Aprovada")
      .map((request) => request.student),
  ]).size
  const issuedCertificates =
    415 +
    mockLectures
      .filter((lecture) => lecture.certificatesIssued)
      .reduce(
        (total, lecture) =>
          total + lecture.participants.filter((participant) => participant.present).length,
        0,
      )
  const reportContent = activities
    .map(
      (activity) =>
        `${activity.name},${activity.type},${activity.start},${activity.end},${activity.participants},${activity.status}`,
    )
    .join("\n")
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Inteligência institucional"
        title="Relatórios Gerenciais"
        description="Acompanhe indicadores consolidados de cursos, palestras, matrículas e certificações."
        action={<span className="badge badge-blue">Visão do Administrador</span>}
      />
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setPeriod({ start: startInput, end: endInput })
        }}
        className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-base font-extrabold">Período do relatório</h2>
            <p className="mt-1 text-xs text-muted">
              Defina o intervalo para consolidar os indicadores.
            </p>
          </div>
          <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_1fr_auto] lg:max-w-2xl">
            <label>
              <span className="field-label">Data Inicial</span>
              <input
                value={startInput}
                onChange={(event) => setStartInput(event.target.value)}
                required
                type="date"
                className="standalone-input"
              />
            </label>
            <label>
              <span className="field-label">Data Final</span>
              <input
                value={endInput}
                onChange={(event) => setEndInput(event.target.value)}
                min={startInput}
                required
                type="date"
                className="standalone-input"
              />
            </label>
            <button className="primary-button self-end sm:w-auto">
              <Icon name="search" className="size-4" /> Filtrar
            </button>
          </div>
        </div>
      </form>
      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [String(activeCourses).padStart(2, "0"), "Total de Cursos Ativos", "book", "orange"],
          [
            String(lecturesInPeriod).padStart(2, "0"),
            "Total de Palestras Realizadas",
            "calendar",
            "teal",
          ],
          [
            String(enrolledStudents).padStart(2, "0"),
            "Total de Alunos Matriculados",
            "students",
            "blue",
          ],
          [String(issuedCertificates), "Total de Certificados Emitidos", "certificate", "orange"],
        ].map(([value, label, icon, color]) => (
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
              <Icon name={icon as IconName} />
            </span>
            <div>
              <div className="text-2xl font-extrabold">{value}</div>
              <div className="mt-1 text-xs font-semibold leading-5 text-muted">{label}</div>
            </div>
          </article>
        ))}
      </section>
      <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-extrabold">Resumo por curso e atividade</h2>
            <p className="mt-1 text-xs text-muted">
              {activities.length} atividades no período de{" "}
              {new Date(`${period.start}T12:00:00`).toLocaleDateString("pt-BR")} a{" "}
              {new Date(`${period.end}T12:00:00`).toLocaleDateString("pt-BR")}
            </p>
          </div>
          <div className="relative">
            <button
              onClick={() => setExportOpen((open) => !open)}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-orange px-5 text-xs font-extrabold text-white"
            >
              Exportar Relatório (PDF/CSV){" "}
              <Icon
                name="chevron"
                className={`size-4 transition ${exportOpen ? "-rotate-90" : "rotate-90"}`}
              />
            </button>
            {exportOpen && (
              <div className="absolute right-0 top-14 z-10 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <button
                  onClick={() => {
                    downloadExport(
                      "relatorio-gerencial",
                      `PREFEITURA DE FORTALEZA / SMS / ESPFOR\nRELATÓRIO GERENCIAL\nPeríodo: ${period.start} a ${period.end}\n\n${reportContent}`,
                      "pdf",
                    )
                    setExportOpen(false)
                  }}
                  className="w-full rounded-xl px-3 py-3 text-left text-xs font-bold hover:bg-orange-soft"
                >
                  Exportar em PDF
                </button>
                <button
                  onClick={() => {
                    downloadExport(
                      "relatorio-gerencial",
                      `Atividade,Tipo,Data inicial,Data final,Participantes,Status\n${reportContent}`,
                      "csv",
                    )
                    setExportOpen(false)
                  }}
                  className="w-full rounded-xl px-3 py-3 text-left text-xs font-bold hover:bg-teal-soft"
                >
                  Exportar em CSV
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[50rem]">
            <div className="grid grid-cols-[1.5fr_0.7fr_1fr_0.7fr_0.7fr] gap-4 bg-slate-50 px-6 py-4 text-[0.6rem] font-extrabold uppercase tracking-wider text-muted">
              <span>Curso / Atividade</span>
              <span>Tipo</span>
              <span>Período</span>
              <span>Participantes</span>
              <span>Status</span>
            </div>
            {activities.map((activity) => (
              <div
                key={`${activity.type}-${activity.name}`}
                className="grid grid-cols-[1.5fr_0.7fr_1fr_0.7fr_0.7fr] items-center gap-4 border-t border-slate-100 px-6 py-4 text-xs"
              >
                <strong>{activity.name}</strong>
                <span>{activity.type}</span>
                <span className="text-muted">
                  {new Date(`${activity.start}T12:00:00`).toLocaleDateString("pt-BR")}
                  {activity.end !== activity.start
                    ? ` — ${new Date(`${activity.end}T12:00:00`).toLocaleDateString("pt-BR")}`
                    : ""}
                </span>
                <span>{activity.participants}</span>
                <span
                  className={`badge justify-self-start ${
                    ["Ativo", "Concluído", "Concluída"].includes(activity.status)
                      ? "badge-teal"
                      : "badge-blue"
                  }`}
                >
                  {activity.status}
                </span>
              </div>
            ))}
            {!activities.length && (
              <div className="p-12 text-center text-xs text-muted">
                Nenhuma atividade encontrada no período selecionado.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
