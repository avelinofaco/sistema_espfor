import { useRef, useState, useSyncExternalStore, type FormEvent } from "react"
import { reviewEnrollment } from "../services"
import {
  getDemoRevision,
  subscribeDemo,
  courseData,
  mockEnrollmentRequests,
} from "@/mocks/legacyData"
import { Toast } from "@/shared/ui/Toast"
import type { EnrollmentRequest, EnrollmentStatus, Profile } from "@/shared/types"

type Decision = "Aprovar" | "Recusar"
type Feedback = { message: string; kind: "error" | "success" } | null

function matchesCourse(request: EnrollmentRequest, courseId: string) {
  const course = courseData.find((item) => item.id === courseId)
  return Boolean(
    course && (request.courseId ? request.courseId === course.id : request.course === course.title),
  )
}

function remainingVacancies(courseId: string) {
  const course = courseData.find((item) => item.id === courseId)
  if (!course) return 0
  const approved = mockEnrollmentRequests.filter(
    (request) => request.status === "Aprovada" && matchesCourse(request, courseId),
  ).length
  return Math.max(0, course.vacancies - approved)
}

function formatRequestedDate(value: string) {
  const relativeDate = /^(Hoje|Ontem)(?:,|$)/i.exec(value)
  if (relativeDate) {
    const date = new Date()
    if (relativeDate[1].toLocaleLowerCase("pt-BR") === "ontem") date.setDate(date.getDate() - 1)
    return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(date)
  }

  const textualDate = /^(\d{1,2})\s+([a-zç]+)/i.exec(value)
  if (textualDate) {
    const months: Record<string, string> = {
      jan: "01",
      fev: "02",
      mar: "03",
      abr: "04",
      mai: "05",
      jun: "06",
      jul: "07",
      ago: "08",
      set: "09",
      out: "10",
      nov: "11",
      dez: "12",
    }
    const month = months[textualDate[2].toLocaleLowerCase("pt-BR").slice(0, 3)]
    if (month) return `${textualDate[1].padStart(2, "0")}/${month}`
  }

  const datePart = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  const date = datePart
    ? new Date(`${datePart[1]}-${datePart[2]}-${datePart[3]}T12:00:00`)
    : new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(date)
}

export function CursosSecretaria({ profile }: { profile: Profile }) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const [courseFilter, setCourseFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState<EnrollmentStatus | "Todas">("Pendente")
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [decision, setDecision] = useState<Decision>("Aprovar")
  const [reason, setReason] = useState("")
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [busy, setBusy] = useState(false)
  const locked = useRef(false)

  const requests = mockEnrollmentRequests
  const selectedRequest = requests.find((request) => request.id === selectedId) ?? null
  const selectedCourse = selectedRequest
    ? courseData.find((course) =>
        selectedRequest.courseId
          ? course.id === selectedRequest.courseId
          : course.title === selectedRequest.course,
      )
    : null
  const courseRequests = courseFilter
    ? requests.filter((request) => matchesCourse(request, courseFilter))
    : requests
  const visibleRequests = courseRequests.filter(
    (request) => statusFilter === "Todas" || request.status === statusFilter,
  )
  const pendingCount = courseRequests.filter((request) => request.status === "Pendente").length
  const approvedCount = courseRequests.filter((request) => request.status === "Aprovada").length
  const totalRemaining = courseFilter
    ? remainingVacancies(courseFilter)
    : courseData.reduce((total, course) => total + remainingVacancies(course.id), 0)
  const selectedRemaining = selectedCourse ? remainingVacancies(selectedCourse.id) : 0
  const analyzed = selectedRequest !== null && selectedRequest.status !== "Pendente"
  const displayedDecision: Decision =
    selectedRequest?.status === "Aprovada"
      ? "Aprovar"
      : selectedRequest?.status === "Recusada"
        ? "Recusar"
        : decision

  function selectRequest(request: EnrollmentRequest) {
    setSelectedId(request.id)
    setDecision("Aprovar")
    setReason(request.refusalReason ?? "")
    setFeedback(null)
  }

  function clearSelection() {
    setSelectedId(null)
    setDecision("Aprovar")
    setReason("")
    setFeedback(null)
  }

  async function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedRequest || analyzed || locked.current) return
    if (decision === "Aprovar" && selectedRemaining <= 0) {
      setFeedback({ kind: "error", message: "Não há vagas disponíveis para este curso." })
      return
    }
    if (decision === "Recusar" && !reason.trim()) {
      setFeedback({ kind: "error", message: "Informe o motivo da recusa." })
      return
    }

    locked.current = true
    setBusy(true)
    setFeedback(null)
    try {
      const status: EnrollmentStatus = decision === "Aprovar" ? "Aprovada" : "Recusada"
      await reviewEnrollment(profile, selectedRequest.id, status, reason)
      setFeedback({
        kind: "success",
        message: `Inscrição ${status === "Aprovada" ? "aprovada" : "recusada"} com sucesso.`,
      })
      setSelectedId(null)
      setDecision("Aprovar")
      setReason("")
    } catch (error) {
      setFeedback({
        kind: "error",
        message: error instanceof Error ? error.message : String(error),
      })
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5 text-[0.65rem] font-semibold text-muted">
        Portal / Cursos / Inscrições
      </div>
      <div className="mb-4">
        <div className="text-[0.65rem] font-extrabold uppercase tracking-[0.16em] text-teal-dark">
          CURSOS / INSCRIÇÕES
        </div>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
          Inscrições em cursos
        </h1>
        <p className="mt-1 text-xs text-muted">Analise pedidos conforme as vagas disponíveis.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <label>
          <span className="sr-only">Filtrar por curso</span>
          <select
            aria-label="Filtrar por curso"
            value={courseFilter}
            onChange={(event) => setCourseFilter(event.target.value)}
            className="h-9 min-w-36 rounded-lg border border-brand-orange bg-brand-orange px-3 text-xs font-extrabold text-white outline-none"
          >
            <option value="">Filtrar por curso</option>
            {courseData.map((course) => (
              <option className="bg-white text-ink" key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Filtrar por situação</span>
          <select
            aria-label="Filtrar por situação"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as EnrollmentStatus | "Todas")}
            className="h-9 min-w-24 rounded-lg border border-brand-teal bg-white px-3 text-xs font-extrabold text-teal-dark outline-none"
          >
            <option>Pendente</option>
            <option>Aprovada</option>
            <option>Recusada</option>
            <option>Todas</option>
          </select>
        </label>
      </div>

      <section aria-label="Resumo das inscrições" className="mt-3 grid gap-3 sm:grid-cols-3">
        <article className="rounded-lg border border-slate-200 border-t-2 border-t-brand-orange bg-white p-3">
          <div className="text-[0.65rem] font-semibold text-muted">Pendentes</div>
          <div className="mt-1 text-xl font-extrabold text-ink">{pendingCount}</div>
        </article>
        <article className="rounded-lg border border-slate-200 border-t-2 border-t-brand-teal bg-white p-3">
          <div className="text-[0.65rem] font-semibold text-muted">Vagas restantes</div>
          <div className="mt-1 text-xl font-extrabold text-ink">{totalRemaining}</div>
        </article>
        <article className="rounded-lg border border-slate-200 border-t-2 border-t-brand-orange bg-white p-3">
          <div className="text-[0.65rem] font-semibold text-muted">Aprovadas</div>
          <div className="mt-1 text-xl font-extrabold text-ink">{approvedCount}</div>
        </article>
      </section>

      {feedback?.kind === "error" && (
        <div className="mt-3">
          <Toast kind="error">{feedback.message}</Toast>
        </div>
      )}
      {feedback?.kind === "success" && (
        <p className="mt-3 text-xs font-bold text-teal-dark" role="status">
          {feedback.message}
        </p>
      )}
      {busy && (
        <p className="mt-2 text-xs text-muted" role="status">
          Processando decisão…
        </p>
      )}

      <section className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-extrabold text-ink">Registros</h2>
          <span className="text-[0.65rem] text-muted">{visibleRequests.length} registros</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead className="bg-slate-100 text-[0.65rem] font-bold text-ink/70">
              <tr>
                <th className="px-3 py-2.5">Aluno</th>
                <th className="px-3 py-2.5">Curso</th>
                <th className="px-3 py-2.5">Solicitação</th>
                <th className="px-3 py-2.5">Situação</th>
                <th className="px-3 py-2.5">Ação</th>
              </tr>
            </thead>
            <tbody>
              {visibleRequests.map((request) => (
                <tr className="border-t border-slate-100" key={request.id}>
                  <td className="px-3 py-2.5 font-medium text-ink">{request.student}</td>
                  <td className="px-3 py-2.5 text-ink/75">{request.course}</td>
                  <td className="px-3 py-2.5 text-ink/75">
                    {formatRequestedDate(request.requested)}
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-[0.6rem] font-extrabold ${
                        request.status === "Pendente"
                          ? "bg-orange-soft text-orange-dark"
                          : request.status === "Aprovada"
                            ? "bg-teal-soft text-teal-dark"
                            : "bg-red-50 text-red-700"
                      }`}
                    >
                      {request.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => selectRequest(request)}
                      className="font-bold text-teal-dark underline underline-offset-2"
                    >
                      {request.status === "Pendente" ? "Analisar" : "Detalhes"}
                    </button>
                  </td>
                </tr>
              ))}
              {visibleRequests.length === 0 && (
                <tr>
                  <td className="px-3 py-8 text-center text-muted" colSpan={5}>
                    Nenhuma inscrição encontrada para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-extrabold text-ink">Confirmar decisão</h2>
          <span className="text-[0.65rem] text-muted">Detalhe / formulário</span>
        </div>
        <form className="p-4" onSubmit={(event) => void submitDecision(event)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="field-label text-xs">Aluno</span>
              <input
                className="compact-input h-10 bg-slate-100"
                disabled
                value={selectedRequest?.student ?? ""}
                placeholder="Selecione uma inscrição"
              />
            </label>
            <label>
              <span className="field-label text-xs">Curso</span>
              <input
                className="compact-input h-10 bg-slate-100"
                disabled
                value={selectedRequest?.course ?? ""}
                placeholder="Selecione uma inscrição"
              />
            </label>
            <label>
              <span className="field-label text-xs">Vagas restantes</span>
              <input
                className="compact-input h-10 bg-slate-100"
                disabled
                value={selectedCourse ? selectedRemaining : ""}
              />
            </label>
            <label>
              <span className="field-label text-xs">Decisão</span>
              <select
                className="compact-input h-10"
                disabled={!selectedRequest || analyzed || busy}
                value={displayedDecision}
                onChange={(event) => {
                  setDecision(event.target.value as Decision)
                  setFeedback(null)
                }}
              >
                <option value="Aprovar">Aprovar</option>
                <option value="Recusar">Recusar</option>
              </select>
            </label>
          </div>
          <label className="mt-3 block">
            <span className="field-label text-xs">Motivo</span>
            <textarea
              className="form-textarea min-h-[4.5rem] rounded-lg px-3 py-2 text-xs"
              disabled={!selectedRequest || (analyzed && selectedRequest.status !== "Recusada")}
              placeholder="Digite aqui"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value)
                setFeedback(null)
              }}
            />
          </label>
          {selectedRequest &&
            displayedDecision === "Aprovar" &&
            selectedRemaining <= 0 &&
            !analyzed && (
              <p className="mt-2 text-xs font-bold text-red-700" role="alert">
                Não há vagas disponíveis para este curso. A aprovação está bloqueada.
              </p>
            )}
          {analyzed && selectedRequest?.status === "Recusada" && selectedRequest.refusalReason && (
            <p className="mt-2 text-xs text-red-700">
              Motivo registrado: {selectedRequest.refusalReason}
            </p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={clearSelection}
              className="secondary-button h-9 px-3 text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={
                !selectedRequest ||
                analyzed ||
                busy ||
                (displayedDecision === "Aprovar" && selectedRemaining <= 0)
              }
              className="h-9 rounded-lg bg-brand-orange px-3 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Confirmar decisão
            </button>
          </div>
          <p className="mt-3 text-[0.6rem] text-muted">As decisões ficam salvas no sistema.</p>
        </form>
      </section>
    </div>
  )
}
