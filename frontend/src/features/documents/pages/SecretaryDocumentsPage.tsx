import { ModalFrame } from "@/shared/ui/ModalFrame"
import { DemoFilePreview } from "../components/DemoFilePreview"
import { useDemoPreference } from "@/shared/lib/useDemoPreference"
import { can } from "@/app/router/permissions"
import { updateDemo, replaceDemo } from "@/mocks/commands"
import { insertDemo, writeDemo, nextCertificateRegistration, nextDemoId } from "@/mocks/commands"
import { useState, useSyncExternalStore } from "react"
import { Icon } from "@/shared/ui/Icon"
import {
  mockRegistrationRequests,
  systemState,
  mockUserNotifications,
  mockLectures,
  mockUploadedDocuments,
  mockDocumentRequests,
  mockDocumentArchive,
  getDemoRevision,
  subscribeDemo,
} from "@/mocks/legacyData"
import {
  AcademicDocumentRequest,
  ArchivedDocument,
  Profile,
  SessionUser,
  UploadedDocumentStatus,
} from "@/shared/types"
import {
  mockCpfForUser,
  downloadExport,
  formatLectureDate,
  lectureCertificateContent,
} from "@/features/overview/legacyHelpers"

function formatDocumentSent(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("pt-BR").format(date)
}

function documentFormat(file: string) {
  const extension = file.split(".").pop()
  return extension && extension !== file ? extension.toUpperCase() : "Arquivo"
}

export function SecretaryDocumentsPage({ profile }: { profile: Profile }) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const documents = mockUploadedDocuments
  const initialDocument =
    mockUploadedDocuments.find((item) => item.status === "Pendente") ?? mockUploadedDocuments[0]
  const [statusFilter, setStatusFilter] = useState<UploadedDocumentStatus | "Todos">("Todos")
  const [filterMenuOpen, setFilterMenuOpen] = useState(false)
  const [studentSearch, setStudentSearch] = useState("")
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(
    () => initialDocument?.id ?? null,
  )
  const [decision, setDecision] = useState<"Validar" | "Recusar">(() =>
    initialDocument?.status === "Recusado" ? "Recusar" : "Validar",
  )
  const [documentReason, setDocumentReason] = useState(initialDocument?.refusalReason ?? "")
  const [validationError, setValidationError] = useState("")
  const [academicRequests, setAcademicRequests] = useState(() => [...mockDocumentRequests])
  const [selectedAcademicRequest, setSelectedAcademicRequest] =
    useState<AcademicDocumentRequest | null>(null)
  const [rejectionReason, setRejectionReason] = useState("")
  const selectedDocument = documents.find((item) => item.id === selectedDocumentId) ?? null
  const visibleDocuments = documents.filter((item) => {
    const matchesStatus = statusFilter === "Todos" || item.status === statusFilter
    const matchesStudent = item.student
      .toLocaleLowerCase("pt-BR")
      .includes(studentSearch.trim().toLocaleLowerCase("pt-BR"))
    return matchesStatus && matchesStudent
  })
  const [officialTemplates, setOfficialTemplates] = useDemoPreference("official-templates", [
    {
      id: 1,
      name: "Certificado padrão ESPFOR",
      format: "DOCX",
      file: "modelo-certificado-espfor.docx",
    },
    {
      id: 2,
      name: "Declaração de participação",
      format: "PDF",
      file: "modelo-declaracao-participacao.pdf",
    },
  ])
  const [selectedTemplate, setSelectedTemplate] = useState<
    (typeof officialTemplates)[number] | null
  >(null)
  const [importFeedback, setImportFeedback] = useState("")
  const requestedOfficialTemplate = selectedAcademicRequest
    ? officialTemplates.find((template) =>
        selectedAcademicRequest.type.includes("Certificado")
          ? template.name.includes("Certificado")
          : !template.name.includes("Certificado"),
      )
    : null
  const updateStatus = (id: number, status: UploadedDocumentStatus, reason: string) => {
    if (!can("document.validate", profile)) return
    updateDemo("mockUploadedDocuments", (row) => row.id === id, {
      status,
      refusalReason: status === "Recusado" ? reason.trim() : undefined,
    })
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div>
        <div className="mb-2 text-xs font-extrabold uppercase tracking-[0.16em] text-teal-dark">
          DOCUMENTOS
        </div>
        <h1 className="text-3xl font-extrabold tracking-[-0.02em]">Documentos de identificação</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Confira os arquivos enviados pelos alunos.
        </p>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative">
          <button
            type="button"
            aria-expanded={filterMenuOpen}
            onClick={() => setFilterMenuOpen((open) => !open)}
            className="h-11 rounded-xl bg-orange-dark px-4 text-sm font-extrabold text-white hover:bg-orange-dark"
          >
            Filtrar pendentes
            {statusFilter !== "Todos" && (
              <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                {statusFilter}
              </span>
            )}
          </button>
          {filterMenuOpen && (
            <div className="absolute left-0 top-12 z-10 min-w-40 rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
              {(["Todos", "Pendente", "Validado", "Recusado"] as const).map((status) => (
                <button
                  type="button"
                  key={status}
                  onClick={() => {
                    setStatusFilter(status)
                    setFilterMenuOpen(false)
                  }}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50 ${
                    statusFilter === status ? "font-extrabold text-teal-dark" : "text-ink"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          )}
        </div>
        <label className="flex h-11 min-w-0 items-center gap-2 rounded-xl border border-brand-teal bg-white px-3 sm:w-64">
          <Icon name="search" className="size-4 shrink-0 text-teal-dark" />
          <input
            value={studentSearch}
            onChange={(event) => setStudentSearch(event.target.value)}
            placeholder="Buscar aluno"
            aria-label="Buscar aluno"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </label>
      </div>
      <section aria-label="Resumo de documentos" className="mt-4 grid gap-3 sm:grid-cols-3">
        {(
          [
            ["Pendentes", "Pendente", "border-brand-orange"],
            ["Validados", "Validado", "border-brand-teal"],
            ["Recusados", "Recusado", "border-brand-orange"],
          ] as const
        ).map(([label, status, border]) => (
          <div
            key={status}
            className={`rounded-xl border border-slate-200 border-t-2 ${border} bg-white p-4`}
          >
            <div className="text-xs font-semibold text-muted">{label}</div>
            <div className="mt-1 text-2xl font-extrabold">
              {documents.filter((item) => item.status === status).length}
            </div>
          </div>
        ))}
      </section>
      <section className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-extrabold">Registros</h2>
          <span className="text-xs text-muted">{visibleDocuments.length} registros</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-164 border-collapse text-left text-xs">
            <thead className="bg-slate-50 text-[0.65rem] font-bold text-muted">
              <tr>
                <th scope="col" className="px-3 py-3">
                  Aluno
                </th>
                <th scope="col" className="px-3 py-3">
                  Documento
                </th>
                <th scope="col" className="px-3 py-3">
                  Enviado em
                </th>
                <th scope="col" className="px-3 py-3">
                  Situação
                </th>
                <th scope="col" className="px-3 py-3">
                  Ação
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleDocuments.map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="px-3 py-3 font-semibold">{item.student}</td>
                  <td className="px-3 py-3">
                    {item.document} ({documentFormat(item.file)})
                  </td>
                  <td className="px-3 py-3 text-muted">{formatDocumentSent(item.sent)}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-[0.65rem] font-bold ${
                        item.status === "Validado"
                          ? "bg-teal-soft text-teal-dark"
                          : item.status === "Recusado"
                            ? "bg-red-100 text-red-800"
                            : "bg-orange-soft text-orange-dark"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDocumentId(item.id)
                        setDecision(item.status === "Recusado" ? "Recusar" : "Validar")
                        setDocumentReason(item.refusalReason ?? "")
                        setValidationError("")
                      }}
                      className="font-bold text-teal-dark underline underline-offset-2"
                    >
                      {item.status === "Pendente" ? "Visualizar" : "Detalhes"}
                    </button>
                  </td>
                </tr>
              ))}
              {visibleDocuments.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted">
                    Nenhum documento encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-extrabold">Confirmar validação</h2>
          <span className="text-xs text-muted">Detalhe / formulário</span>
        </div>
        {selectedDocument ? (
          <form
            className="p-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!can("document.validate", profile)) return
              if (decision === "Recusar" && !documentReason.trim()) {
                setValidationError("Informe o motivo da recusa antes de confirmar.")
                return
              }
              try {
                updateStatus(
                  selectedDocument.id,
                  decision === "Validar" ? "Validado" : "Recusado",
                  documentReason,
                )
                setValidationError("")
              } catch (error) {
                window.alert(String(error))
              }
            }}
          >
            <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
              <DemoFilePreview fileId={selectedDocument.fileId} name={selectedDocument.file} />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label>
                <span className="field-label">Aluno</span>
                <input
                  readOnly
                  value={selectedDocument.student}
                  className="compact-input bg-slate-100"
                />
              </label>
              <label>
                <span className="field-label">Arquivo</span>
                <input
                  readOnly
                  value={selectedDocument.file}
                  className="compact-input bg-slate-100"
                />
              </label>
              <label>
                <span className="field-label">Decisão</span>
                <select
                  value={decision}
                  onChange={(event) => {
                    setDecision(event.target.value as "Validar" | "Recusar")
                    setValidationError("")
                  }}
                  className="compact-input"
                >
                  <option value="Validar">Validar</option>
                  <option value="Recusar">Recusar</option>
                </select>
              </label>
              <label className="sm:col-span-2">
                <span className="field-label">Motivo</span>
                <textarea
                  value={documentReason}
                  onChange={(event) => {
                    setDocumentReason(event.target.value)
                    setValidationError("")
                  }}
                  placeholder="Digite aqui"
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={validationError ? "document-validation-error" : undefined}
                  className="form-textarea min-h-20 rounded-lg"
                />
              </label>
            </div>
            {validationError && (
              <p id="document-validation-error" role="alert" className="mt-2 text-sm text-red-800">
                {validationError}
              </p>
            )}
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedDocumentId(null)
                  setDocumentReason("")
                  setValidationError("")
                }}
                className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-10 rounded-lg bg-orange-dark px-4 text-sm font-extrabold text-white"
              >
                Confirmar validação
              </button>
            </div>
          </form>
        ) : (
          <p className="p-6 text-center text-sm text-muted">
            Selecione um registro para analisar o documento.
          </p>
        )}
      </section>
      {academicRequests.length > 0 && (
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
          <div>
            <h2 className="text-lg font-extrabold">Solicitações de declarações e certificados</h2>
            <p className="mt-1 text-xs text-muted">
              Analise os documentos solicitados pelos alunos antes da emissão.
            </p>
          </div>
          <div className="mt-5 space-y-3">
            {academicRequests.map((request) => (
              <div
                key={request.id}
                className="flex flex-col justify-between gap-4 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center"
              >
                <div className="grid gap-x-8 gap-y-1 text-xs leading-5 text-muted sm:grid-cols-2">
                  <div>
                    <strong className="text-ink">Nome:</strong> {request.student}
                  </div>
                  <div>
                    <strong className="text-ink">CPF:</strong> {request.cpf}
                  </div>
                  <div>
                    <strong className="text-ink">Matrícula:</strong> {request.enrollment}
                  </div>
                  <div>
                    <strong className="text-ink">Tipo de documento:</strong> {request.type}
                  </div>
                  <div>
                    <strong className="text-ink">Via:</strong> {request.issuance}
                  </div>
                  <div>
                    <strong className="text-ink">Curso:</strong> {request.course}
                  </div>
                </div>
                {request.status === "Pendente" ? (
                  <button
                    onClick={() => {
                      setSelectedAcademicRequest(request)
                      setRejectionReason("")
                    }}
                    className="rounded-xl bg-brand-blue px-4 py-2.5 text-xs font-bold text-white"
                  >
                    Analisar e preparar documento
                  </button>
                ) : (
                  <span
                    className={`badge ${
                      request.status === "Aprovado" ? "badge-teal" : "badge-orange"
                    }`}
                  >
                    {request.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      {selectedAcademicRequest && (
        <ModalFrame label="Emitir documento" onClose={() => setSelectedAcademicRequest(null)}>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (!can("document.issue", profile)) return
              const registrationNumber = selectedAcademicRequest.type.includes("Certificado")
                ? nextCertificateRegistration()
                : undefined

              const content = `${selectedAcademicRequest.type.toUpperCase()}\n${selectedAcademicRequest.issuance}\n${
                registrationNumber ? `Número de Registro: #${registrationNumber}` : ""
              }\n\nAluno: ${selectedAcademicRequest.student}\nCPF: ${selectedAcademicRequest.cpf}\nMatrícula: ${selectedAcademicRequest.enrollment}\nCurso: ${selectedAcademicRequest.course}\nFrequência: ${selectedAcademicRequest.attendance}%\nMédia: ${selectedAcademicRequest.grade}\nSituação: ${selectedAcademicRequest.situation}\n\nDocumento gerado a partir do modelo oficial ${requestedOfficialTemplate?.name ?? "cadastrado"}.\nESPFOR`
              updateDemo("mockDocumentRequests", (row) => row.id === selectedAcademicRequest.id, {
                status: "Aprovado",
                registrationNumber,
              })
              insertDemo("mockDocumentArchive", {
                id: nextDemoId(),
                student: selectedAcademicRequest.student,
                cpf: selectedAcademicRequest.cpf,
                type: selectedAcademicRequest.type,
                course: selectedAcademicRequest.course,
                issuance: selectedAcademicRequest.issuance,
                year: new Date().getFullYear(),
                registrationNumber,
                issuedAt: new Intl.DateTimeFormat("pt-BR").format(new Date()),
                source: "Sistema",
              })
              setAcademicRequests((current) =>
                current.map((item) =>
                  item.id === selectedAcademicRequest.id ? { ...item, status: "Aprovado" } : item,
                ),
              )
              insertDemo("mockUserNotifications", {
                id: nextDemoId(),
                requestId: selectedAcademicRequest.id,
                user: selectedAcademicRequest.student,
                title: "Documento disponível",
                message: `${selectedAcademicRequest.type} gerado com o modelo oficial e enviado pela Secretaria.`,
                downloadTitle: selectedAcademicRequest.type,
                downloadContent: content,
              })
              setSelectedAcademicRequest(null)
            }}
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
                  Preparação e emissão
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-extrabold">{selectedAcademicRequest.type}</h2>
                  <span className="badge badge-orange">{selectedAcademicRequest.issuance}</span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  Solicitação de {selectedAcademicRequest.student}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAcademicRequest(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
            <section className="mt-6">
              <h3 className="text-sm font-extrabold">Dados do aluno</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Nome completo", selectedAcademicRequest.student],
                  ["CPF", selectedAcademicRequest.cpf],
                  ["Matrícula", selectedAcademicRequest.enrollment],
                  ["Curso", selectedAcademicRequest.course],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-slate-50 p-4">
                    <div className="text-[0.6rem] font-bold uppercase tracking-wider text-muted">
                      {label}
                    </div>
                    <div className="mt-2 text-xs font-extrabold">{value}</div>
                  </div>
                ))}
              </div>
            </section>
            <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="text-sm font-extrabold">Análise da solicitação</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white p-3">
                  <div className="text-[0.6rem] text-muted">Frequência</div>
                  <div
                    className={`mt-1 text-lg font-extrabold ${
                      selectedAcademicRequest.attendance >= 75
                        ? "text-teal-dark"
                        : "text-brand-orange"
                    }`}
                  >
                    {selectedAcademicRequest.attendance}%
                  </div>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <div className="text-[0.6rem] text-muted">Média</div>
                  <div
                    className={`mt-1 text-lg font-extrabold ${
                      selectedAcademicRequest.grade >= 7 ? "text-teal-dark" : "text-brand-orange"
                    }`}
                  >
                    {selectedAcademicRequest.grade}
                  </div>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <div className="text-[0.6rem] text-muted">Situação</div>
                  <div className="mt-1 text-lg font-extrabold">
                    {selectedAcademicRequest.situation}
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs leading-5 text-muted">
                {selectedAcademicRequest.type.includes("Certificado")
                  ? "Para emitir o certificado, confirme presença mínima de 75%, média 7,0 e conclusão do curso."
                  : "Declarações não exigem frequência ou média mínima."}
              </p>
            </section>
            <section className="mt-6 rounded-2xl bg-blue-soft p-6">
              <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand-blue">
                Prévia preenchida automaticamente
              </div>
              <div className="mx-auto mt-5 max-w-2xl rounded-xl bg-white p-7 text-center shadow-card">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-left text-xs font-extrabold uppercase tracking-wider text-brand-teal">
                    Escola de Saúde Pública de Fortaleza
                  </div>
                  <span className="badge badge-orange">{selectedAcademicRequest.issuance}</span>
                </div>
                <h3 className="mt-6 text-2xl font-extrabold">
                  {selectedAcademicRequest.type.toUpperCase()}
                </h3>
                {selectedAcademicRequest.type.includes("Certificado") && (
                  <div className="mt-2 text-xs font-extrabold text-brand-blue">
                    Próximo Número de Registro: #{systemState.lastCertificateRegistration + 1}
                  </div>
                )}
                <p className="mt-6 text-sm leading-7 text-muted">
                  Declaramos para os devidos fins que{" "}
                  <strong className="text-ink">{selectedAcademicRequest.student}</strong>, CPF{" "}
                  <strong className="text-ink">{selectedAcademicRequest.cpf}</strong>, matrícula{" "}
                  <strong className="text-ink">{selectedAcademicRequest.enrollment}</strong>,
                  participa do curso{" "}
                  <strong className="text-ink">{selectedAcademicRequest.course}</strong>.
                </p>
                <div className="mt-7 text-xs text-muted">
                  Frequência: {selectedAcademicRequest.attendance}% · Média:{" "}
                  {selectedAcademicRequest.grade} · {selectedAcademicRequest.situation}
                </div>
              </div>
            </section>
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl bg-teal-soft p-5">
                <div className="text-xs font-extrabold text-teal-dark">
                  Documento pronto para envio
                </div>
                <p className="mt-2 text-xs leading-5 text-muted">
                  {requestedOfficialTemplate
                    ? "O sistema aplicará os dados conferidos ao modelo oficial correspondente."
                    : "Cadastre um modelo oficial compatível antes de enviar."}
                </p>
                <button
                  type="submit"
                  disabled={
                    !requestedOfficialTemplate ||
                    (selectedAcademicRequest.type.includes("Certificado") &&
                      (selectedAcademicRequest.attendance < 75 ||
                        selectedAcademicRequest.grade < 7 ||
                        selectedAcademicRequest.situation !== "Concluído"))
                  }
                  className="primary-button mt-4 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
                >
                  Enviar ao aluno
                </button>
              </div>
              <div>
                <label className="block">
                  <span className="field-label">Motivo da recusa</span>
                  <textarea
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    className="form-textarea"
                    placeholder="Explique ao aluno o motivo e como regularizar"
                  />
                </label>
                <button
                  type="button"
                  disabled={!rejectionReason.trim()}
                  onClick={() => {
                    updateDemo(
                      "mockDocumentRequests",
                      (row) => row.id === selectedAcademicRequest.id,
                      { status: "Recusado" },
                    )
                    setAcademicRequests((current) =>
                      current.map((item) =>
                        item.id === selectedAcademicRequest.id
                          ? { ...item, status: "Recusado" }
                          : item,
                      ),
                    )
                    insertDemo("mockUserNotifications", {
                      id: nextDemoId(),
                      requestId: selectedAcademicRequest.id,
                      user: selectedAcademicRequest.student,
                      title: "Solicitação de documento recusada",
                      message: rejectionReason,
                    })
                    setSelectedAcademicRequest(null)
                  }}
                  className="mt-3 h-11 w-full rounded-xl bg-orange-soft text-xs font-extrabold text-brand-orange disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Recusar e notificar aluno
                </button>
              </div>
            </div>
          </form>
        </ModalFrame>
      )}
      {profile === "Secretária" && (
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
          <div>
            <h2 className="text-lg font-extrabold">Documentos oficiais</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Cadastre modelos de certificados e declarações. O sistema selecionará automaticamente
              o modelo correspondente à solicitação do aluno.
            </p>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const form = new FormData(event.currentTarget)
              const file = form.get("templateFile") as File
              setOfficialTemplates((current) => [
                {
                  id: nextDemoId(),
                  name: String(form.get("templateName")),
                  format: file?.name.toLowerCase().endsWith(".pdf") ? "PDF" : "DOCX",
                  file: file?.name ?? "modelo.docx",
                },
                ...current,
              ])
              ;(event.currentTarget as HTMLFormElement).reset()
            }}
            className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-5 md:grid-cols-[1fr_1fr_auto]"
          >
            <label>
              <span className="field-label">Nome do modelo</span>
              <input
                name="templateName"
                required
                className="standalone-input"
                placeholder="Ex.: Certificado curso livre"
              />
            </label>
            <label>
              <span className="field-label">Arquivo PDF ou Word</span>
              <input
                name="templateFile"
                required
                type="file"
                accept=".pdf,.doc,.docx"
                className="block h-14 w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-blue-soft file:px-3 file:py-2 file:text-xs file:font-bold file:text-brand-blue"
              />
            </label>
            <button className="primary-button self-end md:w-auto">Cadastrar layout</button>
          </form>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {officialTemplates.map((template) => (
              <div
                key={template.id}
                className="flex items-center gap-4 rounded-2xl border border-slate-100 p-4"
              >
                <span className="card-icon bg-blue-soft text-brand-blue">
                  <Icon name="certificate" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold">{template.name}</div>
                  <div className="mt-1 truncate text-xs text-muted">{template.file}</div>
                </div>
                <button
                  onClick={() => setSelectedTemplate(template)}
                  className="rounded-xl bg-blue-soft px-4 py-2.5 text-xs font-extrabold text-brand-blue"
                >
                  Visualizar
                </button>
                <button
                  onClick={() =>
                    setOfficialTemplates((current) =>
                      current.filter((item) => item.id !== template.id),
                    )
                  }
                  className="rounded-xl bg-orange-soft px-4 py-2.5 text-xs font-extrabold text-brand-orange"
                >
                  Excluir
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
      {profile === "Secretária" && (
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
          <div className="flex items-center gap-4">
            <span className="card-icon bg-orange-soft text-brand-orange">
              <Icon name="document" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold">Importar Base Histórica (Planilha)</h2>
              <p className="mt-1 text-xs text-muted">
                Adicione certificados legados ao Acervo de Documentos e continue a numeração
                sequencial.
              </p>
            </div>
          </div>
          <label className="mt-5 block cursor-pointer rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 transition hover:border-brand-teal">
            <input
              type="file"
              accept=".xlsx,.csv"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) return
                const historical = Array.from({ length: 2148 }, (_, index): ArchivedDocument => ({
                  id: 100000 + index,
                  student: `Registro Histórico ${String(index + 1).padStart(4, "0")}`,
                  cpf: String(10000000000 + index),
                  type: "Certificado de conclusão",
                  course: ["Vigilância em Saúde", "Atenção Primária", "Saúde Mental"][index % 3],
                  issuance: "1ª Via",
                  year: 2024 + (index % 3),
                  registrationNumber: index + 1,
                  issuedAt: `15/06/${2024 + (index % 3)}`,
                  source: "Base histórica",
                }))
                const systemDocuments = mockDocumentArchive.filter(
                  (document) => document.source === "Sistema",
                )
                replaceDemo("mockDocumentArchive", [...historical, ...systemDocuments])
                writeDemo("systemState", "lastCertificateRegistration", 2148)
                setImportFeedback(
                  "2.148 certificados importados com sucesso — Último número identificado: #2148",
                )
                event.target.value = ""
              }}
            />
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-xs font-extrabold">Selecionar planilha .xlsx ou .csv</div>
                <div className="mt-1 text-xs text-muted">
                  O sistema identifica duplicidades e o último número de registro.
                </div>
              </div>
              <span className="rounded-xl bg-brand-orange px-4 py-3 text-xs font-extrabold text-white">
                Escolher arquivo
              </span>
            </div>
          </label>
          {importFeedback && (
            <div className="mt-4 rounded-2xl bg-teal-soft p-4 text-xs font-extrabold text-teal-dark">
              <div className="flex items-center gap-2">
                <Icon name="check" className="size-4" />
                {importFeedback}
              </div>
              <div className="mt-2 text-xs font-semibold text-ink/65">
                Próximo certificado gerado pelo sistema: #2149
              </div>
            </div>
          )}
        </section>
      )}
      {selectedTemplate && (
        <ModalFrame label="Modelo de documento" onClose={() => setSelectedTemplate(null)}>
          <section className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
                  Modelo oficial
                </div>
                <h2 className="mt-2 text-2xl font-extrabold">{selectedTemplate.name}</h2>
                <p className="mt-1 text-xs text-muted">{selectedTemplate.file}</p>
              </div>
              <button
                onClick={() => setSelectedTemplate(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
            <div className="mt-6 rounded-2xl bg-slate-100 p-6 sm:p-10">
              <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-lg">
                <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-teal">
                  Escola de Saúde Pública de Fortaleza
                </div>
                <h3 className="mt-8 text-3xl font-extrabold text-ink">
                  {selectedTemplate.name.includes("Certificado") ? "CERTIFICADO" : "DECLARAÇÃO"}
                </h3>
                <p className="mt-8 text-sm leading-7 text-muted">
                  Certificamos que <strong className="text-ink">[NOME DO ALUNO]</strong> concluiu o
                  curso <strong className="text-ink">[NOME DO CURSO]</strong>, com carga horária de{" "}
                  <strong className="text-ink">[CARGA HORÁRIA]</strong>, realizado no período de{" "}
                  <strong className="text-ink">[PERÍODO]</strong>.
                </p>
                <div className="mx-auto mt-12 h-px w-48 bg-slate-300" />
                <div className="mt-2 text-xs font-bold">Assinatura da Secretaria</div>
              </div>
            </div>
          </section>
        </ModalFrame>
      )}
    </div>
  )
}
