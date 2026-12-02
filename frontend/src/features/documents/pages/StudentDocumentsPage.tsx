import { ModalFrame } from "@/shared/ui/ModalFrame"
import { saveDemoFile } from "@/mocks/storage/files"
import { updateDemo } from "@/mocks/commands"
import { insertDemo, nextDemoId } from "@/mocks/commands"
import { useState, useSyncExternalStore } from "react"
import { Icon } from "@/shared/ui/Icon"
import { PageHeading } from "@/shared/ui/PageHeading"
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

export function StudentDocumentsPage({ user }: { user: SessionUser }) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const [documentType, setDocumentType] = useState("Declaração de comparecimento")
  const [documentCourse, setDocumentCourse] = useState("Vigilância em Saúde e Atenção Primária")
  const [documentRequests, setDocumentRequests] = useState(() =>
    mockDocumentRequests.filter((request) => request.student === user.name),
  )
  const [secondCopyRecord, setSecondCopyRecord] = useState<{
    course: string
    type: string
    attendance: number
    grade: number
    completed: boolean
  } | null>(null)
  const [uploads, setUploads] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      mockUploadedDocuments
        .filter((item) => (item.userId ? item.userId === user.userId : item.student === user.name))
        .map((item) => [item.document, item.file]),
    ),
  )
  const uploadedIdentity = mockUploadedDocuments.find(
    (item) =>
      item.document === "Documento de identificação" &&
      (item.userId ? item.userId === user.userId : item.student === user.name),
  )
  const records = [
    {
      course: "Vigilância em Saúde e Atenção Primária",
      attendance: 92,
      grade: 8.6,
      completed: true,
    },
    {
      course: "Planejamento e Gestão em Saúde",
      attendance: 81,
      grade: 7.8,
      completed: false,
    },
    {
      course: "Primeiros Socorros",
      attendance: 68,
      grade: 8.1,
      completed: true,
    },
  ]
  const selectedRecord = records.find((record) => record.course === documentCourse)
  const certificateEligible = Boolean(
    selectedRecord?.completed && selectedRecord.attendance >= 75 && selectedRecord.grade >= 7,
  )
  const academicSituation = selectedRecord?.completed ? "Concluído" : "Em andamento"
  const lectureCertificates = mockLectures.flatMap((lecture) =>
    lecture.certificatesIssued
      ? lecture.participants
          .filter(
            (participant) =>
              participant.name === user.name && participant.role === "Aluno" && participant.present,
          )
          .map((participant) => ({ lecture, participant }))
      : [],
  )

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Minha documentação"
        title="Declarações e certificados"
        description="Solicite seu certificado quando os critérios forem atendidos. A Secretaria fará a validação final antes da emissão."
        action={
          <span className="badge badge-blue">
            Critério: 75% de presença e média igual ou superior a 7,0
          </span>
        }
      />
      {lectureCertificates.length > 0 && (
        <section className="mt-8 rounded-3xl border border-brand-teal/20 bg-teal-soft/40 p-6 shadow-card">
          <div className="flex items-center gap-3">
            <span className="card-icon bg-white text-brand-teal">
              <Icon name="certificate" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold">Certificados de palestra</h2>
              <p className="mt-1 text-xs text-muted">
                Documentos liberados pela Secretaria após a confirmação de presença.
              </p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {lectureCertificates.map(({ lecture, participant }) => (
              <div
                key={lecture.id}
                className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="text-xs font-extrabold">Certificado de Palestra</div>
                  <div className="mt-1 text-xs text-muted">
                    {lecture.title} · {formatLectureDate(lecture.date)}
                  </div>
                </div>
                <button
                  onClick={() =>
                    downloadExport(
                      `Certificado - ${lecture.title}`,
                      lectureCertificateContent(lecture, participant),
                      "pdf",
                    )
                  }
                  className="rounded-xl bg-brand-orange px-4 py-3 text-xs font-extrabold text-white"
                >
                  Baixar PDF
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div>
          <h2 className="text-lg font-extrabold">Solicitar documento acadêmico</h2>
          <p className="mt-1 text-xs text-muted">
            A Secretaria analisará a solicitação e emitirá o documento. Declarações não exigem
            frequência ou média mínima.
          </p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1.2fr]">
          <label>
            <span className="field-label">Documento</span>
            <select
              value={documentType}
              onChange={(event) => setDocumentType(event.target.value)}
              className="standalone-input"
            >
              <option>Declaração de comparecimento</option>
              <option>Declaração de participação</option>
              <option>Certificado de conclusão</option>
            </select>
          </label>
          <label>
            <span className="field-label">Curso relacionado</span>
            <select
              value={documentCourse}
              onChange={(event) => setDocumentCourse(event.target.value)}
              className="standalone-input"
            >
              {records.map((record) => (
                <option key={record.course}>{record.course}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="field-label">Nome completo do aluno</span>
              <strong>{user.name}</strong>
            </div>
            <div>
              <span className="field-label">CPF</span>
              <strong>{mockCpfForUser(user)}</strong>
            </div>
            <div>
              <span className="field-label">Matrícula</span>
              <strong>2026.ESP.001</strong>
            </div>
            <div>
              <span className="field-label">Curso</span>
              <strong>{documentCourse}</strong>
            </div>
            <div>
              <span className="field-label">Tipo de documento</span>
              <strong>{documentType}</strong>
            </div>
            <div>
              <span className="field-label">Frequência</span>
              <strong>{selectedRecord?.attendance ?? 0}%</strong>
            </div>
            <div>
              <span className="field-label">Média</span>
              <strong>{selectedRecord?.grade ?? 0}</strong>
            </div>
            <div>
              <span className="field-label">Situação</span>
              <strong>{academicSituation}</strong>
            </div>
          </div>
          <button
            disabled={documentType === "Certificado de conclusão" && !certificateEligible}
            onClick={() => {
              const registration = mockRegistrationRequests.find((item) => item.name === user.name)
              const request: AcademicDocumentRequest = {
                id: nextDemoId(),
                student: user.name,
                cpf: registration?.cpf ?? mockCpfForUser(user),
                enrollment: "2026.ESP.001",
                course: documentCourse,
                type: documentType,
                attendance: selectedRecord?.attendance ?? 0,
                grade: selectedRecord?.grade ?? 0,
                situation: academicSituation,
                status: "Pendente",
                issuance: "1ª Via",
              }
              insertDemo("mockDocumentRequests", request)
              setDocumentRequests((current) => [request, ...current])
            }}
            className="primary-button mt-5 sm:w-auto disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
          >
            Solicitar documento
          </button>
        </div>
        {documentType === "Certificado de conclusão" && !certificateEligible && (
          <p className="mt-3 text-xs font-semibold text-brand-orange">
            Certificado indisponível: este curso ainda não atende aos critérios de conclusão,
            presença mínima de 75% e média 7,0.
          </p>
        )}
        {documentRequests.length > 0 && (
          <div className="mt-5 space-y-2">
            {documentRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs"
              >
                <span>
                  <strong>{request.type}</strong> · {request.course} · {request.issuance}
                </span>
                <span className="badge badge-orange">{request.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="mt-8 space-y-4">
        {records.map((record) => {
          const eligible = record.completed && record.attendance >= 75 && record.grade >= 7
          return (
            <article
              key={record.course}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-6"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                <span
                  className={`card-icon ${
                    eligible ? "bg-teal-soft text-brand-teal" : "bg-slate-100 text-muted"
                  }`}
                >
                  <Icon name={eligible ? "certificate" : "lock"} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-extrabold">{record.course}</h2>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-muted">
                    <span>
                      Frequência:{" "}
                      <strong
                        className={record.attendance >= 75 ? "text-teal-dark" : "text-brand-orange"}
                      >
                        {record.attendance}%
                      </strong>
                    </span>
                    <span>
                      Média:{" "}
                      <strong
                        className={record.grade >= 7 ? "text-teal-dark" : "text-brand-orange"}
                      >
                        {record.grade}
                      </strong>
                    </span>
                    <span>
                      Situação:{" "}
                      <strong className="text-ink">
                        {record.completed ? "Concluído" : "Em andamento"}
                      </strong>
                    </span>
                  </div>
                </div>
                {record.completed && eligible && (
                  <button
                    onClick={() =>
                      setSecondCopyRecord({
                        ...record,
                        type: "Certificado de conclusão",
                      })
                    }
                    className="shrink-0 rounded-xl bg-blue-soft px-4 py-3 text-xs font-extrabold text-brand-blue"
                  >
                    Solicitar 2ª Via
                  </button>
                )}
              </div>
              {!eligible && (
                <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-muted">
                  {record.completed
                    ? "Certificado indisponível: é necessário ter ao menos 75% de frequência e média 7."
                    : "O certificado será liberado após a conclusão do curso e o atendimento aos critérios."}
                </p>
              )}
            </article>
          )
        })}
      </section>
      <section className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div>
          <h2 className="text-base font-extrabold">Histórico de documentos emitidos</h2>
          <p className="mt-1 text-xs text-muted">
            Solicite uma nova via de declarações ou certificados já concluídos.
          </p>
        </div>
        <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="card-icon bg-teal-soft text-brand-teal">
              <Icon name="document" />
            </span>
            <div>
              <div className="text-xs font-extrabold">Declaração de participação</div>
              <div className="mt-1 text-xs text-muted">
                Vigilância em Saúde e Atenção Primária · Emitida em 18/12/2025
              </div>
            </div>
          </div>
          <button
            onClick={() =>
              setSecondCopyRecord({
                course: "Vigilância em Saúde e Atenção Primária",
                type: "Declaração de participação",
                attendance: 92,
                grade: 8.6,
                completed: true,
              })
            }
            className="rounded-xl bg-blue-soft px-4 py-3 text-xs font-extrabold text-brand-blue"
          >
            Solicitar 2ª Via
          </button>
        </div>
      </section>
      {secondCopyRecord && (
        <ModalFrame label="Solicitar segunda via" onClose={() => setSecondCopyRecord(null)}>
          <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <span className="card-icon bg-blue-soft text-brand-blue">
              <Icon name="document" />
            </span>
            <h2 className="mt-5 text-xl font-extrabold">Solicitar 2ª Via</h2>
            <p className="mt-2 text-xs leading-5 text-muted">
              Confirme a solicitação de uma nova via de{" "}
              <strong className="text-ink">{secondCopyRecord.type}</strong> para{" "}
              {secondCopyRecord.course}.
            </p>
            <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-xs">
              <div>
                <strong>Aluno:</strong> {user.name}
              </div>
              <div className="mt-2">
                <strong>CPF:</strong> {mockCpfForUser(user)}
              </div>
              <div className="mt-2">
                <strong>Via solicitada:</strong> 2ª Via
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setSecondCopyRecord(null)} className="secondary-button flex-1">
                Cancelar
              </button>
              <button
                onClick={() => {
                  const request: AcademicDocumentRequest = {
                    id: nextDemoId(),
                    student: user.name,
                    cpf: mockCpfForUser(user),
                    enrollment: "2026.ESP.001",
                    course: secondCopyRecord.course,
                    type: secondCopyRecord.type,
                    attendance: secondCopyRecord.attendance,
                    grade: secondCopyRecord.grade,
                    situation: "Concluído",
                    status: "Pendente",
                    issuance: "2ª Via",
                  }
                  insertDemo("mockDocumentRequests", request)
                  setDocumentRequests((current) => [request, ...current])
                  setSecondCopyRecord(null)
                }}
                className="primary-button flex-1"
              >
                Confirmar pedido
              </button>
            </div>
          </section>
        </ModalFrame>
      )}
      <section className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div>
          <h2 className="text-base font-extrabold">Enviar documentação</h2>
          <p className="mt-1 text-xs leading-5 text-muted">
            Envie os arquivos para análise da Coordenação ou Secretaria. Formatos aceitos: PDF, JPG
            e PNG.
          </p>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[["Identidade", "Documento de identificação"]].map(([documentName, canonicalName]) => (
            <label
              key={documentName}
              className="cursor-pointer rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 transition hover:border-brand-teal hover:bg-teal-soft/30"
            >
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="sr-only"
                onChange={async (event) => {
                  const file = event.target.files?.[0]
                  if (file) {
                    let fileId: string
                    try {
                      fileId = await saveDemoFile(file)
                    } catch (error) {
                      window.alert(String(error))
                      return
                    }
                    setUploads((current) => ({
                      ...current,
                      [documentName]: file.name,
                    }))
                    const existing = mockUploadedDocuments.find(
                      (item) => item.student === user.name && item.document === canonicalName,
                    )
                    if (existing) {
                      updateDemo("mockUploadedDocuments", (row) => row.id === existing.id, {
                        file: file.name,
                        fileId,
                        userId: user.userId,
                        status: "Pendente",
                        sent: new Date().toISOString(),
                        refusalReason: undefined,
                      })
                    } else {
                      insertDemo("mockUploadedDocuments", {
                        id: nextDemoId(),
                        student: user.name,
                        userId: user.userId,
                        fileId,
                        document: canonicalName,
                        file: file.name,
                        sent: new Date().toISOString(),
                        status: "Pendente",
                      })
                    }
                  }
                }}
              />
              <span
                className={`card-icon ${
                  uploads[documentName] ? "bg-teal-soft text-brand-teal" : "bg-white text-muted"
                }`}
              >
                <Icon name={uploads[documentName] ? "check" : "plus"} />
              </span>
              <span className="mt-4 block text-xs font-extrabold">{documentName}</span>
              <span className="mt-2 block truncate text-xs text-muted">
                {uploads[documentName] ?? "Clique para selecionar o arquivo"}
              </span>
              {uploads[documentName] && (
                <span
                  className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[0.6rem] font-extrabold ${
                    uploadedIdentity?.status === "Validado"
                      ? "bg-teal-soft text-teal-dark"
                      : uploadedIdentity?.status === "Recusado"
                        ? "bg-red-100 text-red-800"
                        : "bg-orange-soft text-brand-orange"
                  }`}
                >
                  {uploadedIdentity?.status ?? "Pendente"}
                </span>
              )}
            </label>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-blue-soft p-4 text-xs leading-5 text-ink/70">
          Para o perfil Aluno, solicitamos apenas a identificação. Diplomas e certificados são
          emitidos pela Secretaria após a validação de frequência mínima de 75% e média igual ou
          superior a 7,0.
        </div>
      </section>
      <section className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="text-base font-extrabold">Documentos enviados</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {uploadedIdentity ? (
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
              <span
                className={`card-icon ${
                  uploadedIdentity.status === "Validado"
                    ? "bg-teal-soft text-teal-dark"
                    : uploadedIdentity.status === "Recusado"
                      ? "bg-red-100 text-red-800"
                      : "bg-orange-soft text-orange-dark"
                }`}
              >
                <Icon name={uploadedIdentity.status === "Validado" ? "check" : "document"} />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold">Documento de identificação</div>
                <div className="mt-1 text-xs text-muted">
                  Situação: <strong>{uploadedIdentity.status}</strong>
                </div>
                {uploadedIdentity.status === "Recusado" && uploadedIdentity.refusalReason && (
                  <p className="mt-2 text-xs leading-5 text-red-800">
                    Motivo da recusa: {uploadedIdentity.refusalReason}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="rounded-2xl bg-slate-50 p-4 text-xs text-muted">
              Você ainda não enviou seu documento de identificação.
            </p>
          )}
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
            <span className="card-icon bg-blue-soft text-brand-blue">
              <Icon name="certificate" />
            </span>
            <div>
              <div className="text-xs font-bold">Diplomas e certificados</div>
              <div className="mt-1 text-xs text-muted">Emitidos pela Secretaria após aprovação</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
