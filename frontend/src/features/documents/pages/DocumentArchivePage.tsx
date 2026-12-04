import { ModalFrame } from "@/shared/ui/ModalFrame"
import { useState } from "react"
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

export function DocumentArchivePage() {
  const [year, setYear] = useState("2026")
  const [query, setQuery] = useState("")
  const [type, setType] = useState("Todos")
  const [issuance, setIssuance] = useState("Todas")
  const [selected, setSelected] = useState<ArchivedDocument | null>(null)
  const years = [...new Set(mockDocumentArchive.map((document) => document.year))].sort(
    (a, b) => b - a,
  )
  const filtered = mockDocumentArchive.filter(
    (document) =>
      String(document.year) === year &&
      (type === "Todos" || document.type.startsWith(type)) &&
      (issuance === "Todas" || document.issuance === issuance) &&
      (!query ||
        `${document.student} ${document.cpf}`
          .toLocaleLowerCase("pt-BR")
          .includes(query.toLocaleLowerCase("pt-BR"))),
  )
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Repositório institucional"
        title="Arquivo de documentos"
        description="Consulte certificados e declarações emitidos pelo sistema e importados da base histórica."
        action={
          <span className="badge badge-blue">
            {mockDocumentArchive.length.toLocaleString("pt-BR")} documentos armazenados
          </span>
        }
      />
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label>
            <span className="field-label">Ano</span>
            <select
              value={year}
              onChange={(event) => setYear(event.target.value)}
              className="standalone-input"
            >
              {years.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="field-label">Aluno / CPF</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="standalone-input"
              placeholder="Buscar nome ou CPF"
            />
          </label>
          <label>
            <span className="field-label">Tipo de documento</span>
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="standalone-input"
            >
              <option>Todos</option>
              <option>Certificado</option>
              <option>Declaração</option>
            </select>
          </label>
          <label>
            <span className="field-label">Via</span>
            <select
              value={issuance}
              onChange={(event) => setIssuance(event.target.value)}
              className="standalone-input"
            >
              <option>Todas</option>
              <option>1ª Via</option>
              <option>2ª Via</option>
            </select>
          </label>
        </div>
      </section>
      <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        <div className="flex justify-between gap-4 border-b border-slate-100 p-6">
          <div>
            <h2 className="text-lg font-extrabold">Documentos de {year}</h2>
            <p className="mt-1 text-xs text-muted">
              {filtered.length.toLocaleString("pt-BR")} registros encontrados
              {filtered.length > 50 ? " · exibindo os 50 mais recentes" : ""}
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[62rem]">
            <div className="grid grid-cols-[1.2fr_0.8fr_1.2fr_0.5fr_0.7fr_auto] gap-4 bg-slate-50 px-6 py-4 text-[0.6rem] font-extrabold uppercase text-muted">
              <span>Aluno / CPF</span>
              <span>Documento</span>
              <span>Curso / Atividade</span>
              <span>Via</span>
              <span>Registro</span>
              <span>Ações</span>
            </div>
            {filtered.slice(0, 50).map((document) => (
              <div
                key={document.id}
                className="grid grid-cols-[1.2fr_0.8fr_1.2fr_0.5fr_0.7fr_auto] items-center gap-4 border-t border-slate-100 px-6 py-4 text-xs"
              >
                <div>
                  <strong>{document.student}</strong>
                  <div className="mt-1 text-xs text-muted">{document.cpf}</div>
                </div>
                <span>{document.type}</span>
                <span className="text-muted">{document.course}</span>
                <span className="badge badge-blue justify-self-start">{document.issuance}</span>
                <span className="font-extrabold text-brand-blue">
                  {document.registrationNumber ? `#${document.registrationNumber}` : "—"}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelected(document)}
                    className="rounded-lg bg-blue-soft px-3 py-2 text-xs font-extrabold text-brand-blue"
                  >
                    Visualizar
                  </button>
                  <button
                    onClick={() =>
                      downloadExport(
                        `${document.type}-${document.student}`,
                        `${document.type.toUpperCase()}\n${document.issuance}\n${
                          document.registrationNumber
                            ? `Registro #${document.registrationNumber}`
                            : ""
                        }\n\nAluno: ${document.student}\nCPF: ${document.cpf}\nCurso: ${document.course}\nEmissão: ${document.issuedAt}`,
                        "pdf",
                      )
                    }
                    className="rounded-lg bg-orange-soft px-3 py-2 text-xs font-extrabold text-brand-orange"
                  >
                    PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {selected && (
        <ModalFrame label="Documento arquivado" onClose={() => setSelected(null)}>
          <section className="w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
                  Documento arquivado
                </div>
                <h2 className="mt-2 text-2xl font-extrabold">{selected.type}</h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
            <div className="mt-6 rounded-2xl bg-slate-100 p-6">
              <div className="rounded-xl bg-white p-8 text-center shadow-card">
                <div className="flex justify-between">
                  <strong className="text-xs uppercase text-brand-teal">ESPFOR</strong>
                  <span className="badge badge-orange">{selected.issuance}</span>
                </div>
                <h3 className="mt-8 text-2xl font-extrabold">{selected.type.toUpperCase()}</h3>
                {selected.registrationNumber && (
                  <div className="mt-2 text-xs font-extrabold text-brand-blue">
                    Número de Registro #{selected.registrationNumber}
                  </div>
                )}
                <p className="mt-8 text-sm leading-7 text-muted">
                  Documento emitido para <strong className="text-ink">{selected.student}</strong>,
                  CPF {selected.cpf}, referente a{" "}
                  <strong className="text-ink">{selected.course}</strong>.
                </p>
                <div className="mt-8 text-xs text-muted">
                  Emitido em {selected.issuedAt} · Origem: {selected.source}
                </div>
              </div>
            </div>
          </section>
        </ModalFrame>
      )}
    </div>
  )
}
