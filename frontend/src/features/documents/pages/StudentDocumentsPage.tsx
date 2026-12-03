import { useMemo, useState, useSyncExternalStore } from "react"
import { downloadExport, mockCpfForUser } from "@/features/overview/legacyHelpers"
import { getDemoRevision, mockUserNotifications, readDemo, subscribeDemo } from "@/mocks/legacyData"
import { ModalFrame } from "@/shared/ui/ModalFrame"
import type { AcademicDocumentRequest, SessionUser } from "@/shared/types"
import {
  createAcademicDocumentRequest,
  getStudentDocumentCourses,
  type AcademicDocumentType,
} from "../services"

const statusClass: Record<AcademicDocumentRequest["status"], string> = {
  Pendente: "bg-orange-soft text-orange-dark",
  Aprovado: "bg-teal-soft text-teal-dark",
  Recusado: "bg-red-50 text-red-700",
}

function formatRequestDate(value?: string) {
  if (!value) return "Data não informada"
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(new Date(value))
}

export function StudentDocumentsPage({ user }: { user: SessionUser }) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const [documentType, setDocumentType] = useState<AcademicDocumentType>("Declaração")
  const [courseId, setCourseId] = useState("")
  const [observation, setObservation] = useState("")
  const [formError, setFormError] = useState("")
  const [selectedRequest, setSelectedRequest] = useState<AcademicDocumentRequest | null>(null)
  const courses = useMemo(() => getStudentDocumentCourses(user), [user])
  const requests = readDemo()
    .mockDocumentRequests.filter((request) =>
      request.userId ? request.userId === user.userId : request.student === user.name,
    )
    .sort((a, b) => (b.requestedAt ?? "").localeCompare(a.requestedAt ?? ""))
  const pendingCount = requests.filter((request) => request.status === "Pendente").length
  const availableCount = requests.filter((request) => request.status === "Aprovado").length

  function resetForm() {
    setDocumentType("Declaração")
    setCourseId("")
    setObservation("")
    setFormError("")
  }

  function focusForm(newRequest: boolean) {
    if (newRequest) resetForm()
    document.getElementById("document-request-form")?.scrollIntoView({ behavior: "smooth" })
  }

  function downloadRequest(request: AcademicDocumentRequest) {
    const notification = mockUserNotifications.find(
      (item) =>
        item.requestId === request.id &&
        (item.userId ? item.userId === user.userId : item.user === user.name),
    )
    const content =
      notification?.downloadContent ??
      `${request.type.toUpperCase()}\n\nAluno: ${request.student}\nCurso: ${request.course}\nProtocolo: ${request.protocol ?? `#${request.id}`}\nEmitido em: ${formatRequestDate(request.requestedAt)}`
    downloadExport(request.type, content, "pdf")
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 text-[0.65rem] font-semibold text-muted">Portal / Documentos</div>
      <header>
        <div className="text-[0.65rem] font-extrabold tracking-[0.14em] text-teal-dark">
          DOCUMENTOS
        </div>
        <h1 className="mt-1 text-2xl font-extrabold">Declarações e certificados</h1>
        <p className="mt-1 text-xs text-muted">
          Solicite documentos acadêmicos e acompanhe o retorno.
        </p>
      </header>

      <nav aria-label="Ações rápidas" className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => focusForm(true)}
          className="rounded-lg bg-orange-dark px-4 py-2 text-xs font-extrabold text-white transition hover:bg-brand-orange"
        >
          Nova solicitação
        </button>
        <button
          type="button"
          onClick={() =>
            document.getElementById("document-records")?.scrollIntoView({ behavior: "smooth" })
          }
          className="rounded-lg border border-brand-teal/50 bg-white px-4 py-2 text-xs font-extrabold text-teal-dark transition hover:bg-teal-soft"
        >
          Meus pedidos
        </button>
      </nav>

      <section aria-label="Resumo das solicitações" className="mt-3 grid gap-2 sm:grid-cols-2">
        <article className="rounded-lg border border-slate-200 border-t-2 border-t-brand-orange bg-white px-3 py-3">
          <div className="text-[0.65rem] font-bold text-muted">Pendentes</div>
          <div className="mt-1 text-lg font-extrabold">{pendingCount}</div>
        </article>
        <article className="rounded-lg border border-slate-200 border-t-2 border-t-brand-teal bg-white px-3 py-3">
          <div className="text-[0.65rem] font-bold text-muted">Disponíveis</div>
          <div className="mt-1 text-lg font-extrabold">{availableCount}</div>
        </article>
      </section>

      <section
        id="document-records"
        className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-3 py-3">
          <h2 className="text-sm font-extrabold">Registros</h2>
          <span className="text-[0.65rem] text-muted">
            {requests.length} {requests.length === 1 ? "registro" : "registros"}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] border-collapse text-left text-[0.65rem]">
            <thead className="bg-slate-100 text-muted">
              <tr>
                {["Protocolo", "Documento", "Curso", "Situação", "Ação"].map((heading) => (
                  <th key={heading} className="px-3 py-2.5 font-bold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id} className="border-t border-slate-100">
                  <td className="px-3 py-2.5 text-muted">{request.protocol ?? `#${request.id}`}</td>
                  <td className="px-3 py-2.5">{request.type}</td>
                  <td className="px-3 py-2.5">{request.course}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-[0.6rem] font-extrabold ${statusClass[request.status]}`}
                    >
                      {request.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    {request.status === "Aprovado" ? (
                      <button
                        type="button"
                        onClick={() => downloadRequest(request)}
                        className="font-bold text-teal-dark underline underline-offset-2"
                      >
                        Baixar PDF
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedRequest(request)}
                        className="font-bold text-teal-dark underline underline-offset-2"
                      >
                        {request.status === "Pendente" ? "Detalhes" : "Ver motivo"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-muted">
                    Você ainda não possui solicitações de documentos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section
        id="document-request-form"
        className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-3 py-3">
          <h2 className="text-sm font-extrabold">Solicitar</h2>
          <span className="text-[0.65rem] text-muted">Detalhe / formulário</span>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setFormError("")
            try {
              createAcademicDocumentRequest(user, documentType, courseId, observation)
              resetForm()
            } catch (error) {
              setFormError(error instanceof Error ? error.message : "Não foi possível solicitar.")
            }
          }}
          className="p-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-[0.65rem] font-bold">Tipo de documento</span>
              <select
                required
                value={documentType}
                onChange={(event) => setDocumentType(event.target.value as AcademicDocumentType)}
                className="h-10 w-full rounded-md border border-slate-300 bg-slate-50 px-2 text-xs outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/10"
              >
                <option value="Declaração">Declaração</option>
                <option value="Certificado">Certificado</option>
              </select>
            </label>
            <label>
              <span className="mb-1.5 block text-[0.65rem] font-bold">Curso</span>
              <select
                required
                disabled={courses.length === 0}
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                className="h-10 w-full rounded-md border border-slate-300 bg-slate-50 px-2 text-xs outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">
                  {courses.length === 0 ? "Nenhum curso vinculado" : "Selecione um curso"}
                </option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {courses.length === 0 && (
            <p className="mt-2 text-[0.65rem] text-muted">
              O formulário ficará disponível após a aprovação da sua matrícula em um curso.
            </p>
          )}
          <label className="mt-3 block">
            <span className="mb-1.5 block text-[0.65rem] font-bold">Observação</span>
            <textarea
              value={observation}
              onChange={(event) => setObservation(event.target.value)}
              className="min-h-16 w-full resize-y rounded-md border border-slate-300 bg-slate-50 px-2 py-2 text-xs outline-none placeholder:text-muted focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/10"
              placeholder="Digite aqui"
            />
          </label>
          {formError && (
            <p role="alert" className="mt-2 text-xs font-semibold text-red-700">
              {formError}
            </p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="secondary-button h-9 rounded-md px-3 text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={courses.length === 0}
              className="h-9 rounded-md bg-orange-dark px-3 text-xs font-extrabold text-white transition hover:bg-brand-orange disabled:cursor-not-allowed disabled:opacity-50"
            >
              Solicitar
            </button>
          </div>
        </form>
      </section>

      {selectedRequest && (
        <ModalFrame label="Detalhes da solicitação" onClose={() => setSelectedRequest(null)}>
          <section className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold">
                  {selectedRequest.status === "Recusado" ? "Motivo da recusa" : "Detalhes"}
                </h2>
                <p className="mt-1 text-xs text-muted">
                  {selectedRequest.protocol ?? `#${selectedRequest.id}`} ·{" "}
                  {formatRequestDate(selectedRequest.requestedAt)}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-1 text-[0.6rem] font-extrabold ${statusClass[selectedRequest.status]}`}
              >
                {selectedRequest.status}
              </span>
            </div>
            <dl className="mt-5 space-y-3 text-xs">
              <div>
                <dt className="font-bold">Documento e curso</dt>
                <dd className="mt-1 text-muted">
                  {selectedRequest.type} · {selectedRequest.course}
                </dd>
              </div>
              {selectedRequest.status === "Recusado" ? (
                <div>
                  <dt className="font-bold">Justificativa da Secretaria</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-muted">
                    {selectedRequest.rejectionReason || "Nenhum motivo foi registrado."}
                  </dd>
                </div>
              ) : (
                <div>
                  <dt className="font-bold">Observação</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-muted">
                    {selectedRequest.observation || "Nenhuma observação informada."}
                  </dd>
                </div>
              )}
            </dl>
            <button
              type="button"
              onClick={() => setSelectedRequest(null)}
              className="secondary-button mt-5 h-10 w-full rounded-lg px-4 text-xs"
            >
              Fechar
            </button>
          </section>
        </ModalFrame>
      )}
    </div>
  )
}
