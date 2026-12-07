import type { DemoCollections } from "@/mocks/legacyData"

export const reportTypes = ["Cursos", "Inscrições", "Alunos", "Turmas"] as const
export type ReportType = (typeof reportTypes)[number]
type ReportRow = { id: string; cells: string[] }
export function operationalReport(
  data: DemoCollections,
  type: ReportType,
  from = "",
  to = "",
): { headers: string[]; rows: ReportRow[] } {
  const overlaps = (start: string, end = start) => (!from || end >= from) && (!to || start <= to)
  const dateLabel = (iso: string) => iso.split("-").reverse().join("/")
  if (type === "Cursos")
    return {
      headers: ["Curso", "Projeto", "Início", "Fim", "Vagas"],
      rows: data.courseData
        .filter((c) => overlaps(c.start, c.end))
        .map((c) => ({
          id: c.id,
          cells: [c.title, c.project, dateLabel(c.start), dateLabel(c.end), String(c.vacancies)],
        })),
    }
  if (type === "Inscrições")
    return {
      headers: ["Aluno", "Curso", "Situação", "Solicitação"],
      rows: data.mockEnrollmentRequests.flatMap((request) => {
        const date = /^\d{4}-\d{2}-\d{2}/.exec(request.requested)?.[0]
        if ((from || to) && (!date || !overlaps(date))) return []
        return [
          {
            id: String(request.id),
            cells: [
              request.student,
              request.course,
              request.status,
              date ? dateLabel(date) : request.requested,
            ],
          },
        ]
      }),
    }
  const classes = data.classData.filter((c) => overlaps(c.start, c.end))
  if (type === "Turmas")
    return {
      headers: ["Turma", "Curso", "Sala", "Início", "Fim", "Alunos", "Capacidade"],
      rows: classes.map((c) => ({
        id: String(c.id),
        cells: [
          c.name,
          c.course,
          c.room,
          dateLabel(c.start),
          dateLabel(c.end),
          String(c.students),
          String(c.capacity ?? c.students),
        ],
      })),
    }
  const students = new Map<string, ReportRow>()
  const include = (name: string, email: string, enrollment: string) => {
    const id = email.trim().toLowerCase()
    students.set(id, { id, cells: [name, email, enrollment] })
  }
  if (!from && !to) {
    for (const row of data.mockRegistrationRequests)
      if (row.profile === "Aluno" && row.status === "Aprovado") include(row.name, row.email, "—")
    for (const [name, enrollment, email] of data.studentData) include(name, email, enrollment)
  }
  for (const group of classes)
    for (const [name, enrollment, email] of data.mockClassRosters[group.id] ?? [])
      include(name, email, enrollment)
  return { headers: ["Aluno", "E-mail", "Matrícula"], rows: [...students.values()] }
}

export function reportCsv(report: ReturnType<typeof operationalReport>) {
  const escape = (cell: string) => {
    const value = /^[=+@\-\t\r]/.test(cell) ? "'" + cell : cell
    return '"' + value.replace(/"/g, '""') + '"'
  }
  return (
    "\uFEFF" +
    [report.headers, ...report.rows.map((r) => r.cells)]
      .map((row) => row.map(escape).join(";"))
      .join("\r\n")
  )
}
