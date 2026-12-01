import { useRef, useState, useSyncExternalStore, type FormEvent } from "react"
import { DemoFilePreview } from "@/features/documents/components/DemoFilePreview"
import { saveDemoFile } from "@/mocks/storage/files"
import { insertDemo, nextDemoId, updateDemo } from "@/mocks/commands"
import { getDemoRevision, mockUploadedDocuments, subscribeDemo } from "@/mocks/legacyData"
import { ModalFrame } from "@/shared/ui/ModalFrame"
import type { SessionUser, UploadedDocument } from "@/shared/types"

const acceptedExtensions = new Set(["pdf", "jpg", "jpeg", "png"])

function hasAcceptedExtension(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase()
  return extension ? acceptedExtensions.has(extension) : false
}

function documentLabel(document: string) {
  return document === "Documento de identificação" || document === "RG" ? "Identidade" : document
}

export function StudentDocumentsPage({ user }: { user: SessionUser }) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const records = user.userId
    ? mockUploadedDocuments.filter((item) => item.userId === user.userId)
    : []
  const formRef = useRef<HTMLElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [documentType, setDocumentType] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [editingDocument, setEditingDocument] = useState<UploadedDocument | null>(null)
  const [previewDocument, setPreviewDocument] = useState<UploadedDocument | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const approvedCount = records.filter(
    (item) => item.status === "Aprovado" || item.status === "Validado",
  ).length
  const pendingCount = records.filter((item) => item.status === "Pendente").length

  function scrollToForm() {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  function selectFile(file: File | undefined) {
    setError("")
    if (!file) {
      setSelectedFile(null)
      return
    }
    if (!hasAcceptedExtension(file)) {
      setSelectedFile(null)
      setError("Formato inválido. Escolha um arquivo PDF, JPG, JPEG ou PNG.")
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }
    setSelectedFile(file)
  }

  function clearForm() {
    setDocumentType("")
    setSelectedFile(null)
    setEditingDocument(null)
    setError("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function submitDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    if (!user.userId) {
      setError("Não foi possível identificar a conta do aluno. Entre novamente no portal.")
      return
    }
    if (!documentType || !selectedFile) {
      setError("Selecione o tipo de documento e um arquivo antes de enviar.")
      return
    }
    if (!hasAcceptedExtension(selectedFile)) {
      setError("Formato inválido. Escolha um arquivo PDF, JPG, JPEG ou PNG.")
      return
    }

    setBusy(true)
    try {
      const fileId = await saveDemoFile(selectedFile)
      if (editingDocument) {
        updateDemo("mockUploadedDocuments", (item) => item.id === editingDocument.id, {
          document: documentType,
          file: selectedFile.name,
          fileId,
          sent: new Date().toISOString(),
          status: "Pendente",
          refusalReason: "",
        })
      } else {
        insertDemo("mockUploadedDocuments", {
          id: nextDemoId(),
          userId: user.userId,
          student: user.name,
          document: documentType,
          file: selectedFile.name,
          fileId,
          sent: new Date().toISOString(),
          status: "Pendente",
        })
      }
      clearForm()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    } finally {
      setBusy(false)
    }
  }

  function startResubmission(record: UploadedDocument) {
    setEditingDocument(record)
    setDocumentType(documentLabel(record.document))
    setSelectedFile(null)
    setError("")
    if (fileInputRef.current) fileInputRef.current.value = ""
    scrollToForm()
  }

  return (
    <div className="mx-auto max-w-7xl">
      <header>
        <div className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-teal-dark">
          <span className="h-px w-5 bg-brand-teal" />
          Documentos
        </div>
        <h1 className="text-3xl font-extrabold tracking-[-0.02em]">Minha identificação</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Envie sua identidade ou CNH para validação.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={scrollToForm}
            className="h-10 rounded-lg bg-orange-dark px-4 text-xs font-extrabold text-white transition hover:bg-brand-orange"
          >
            Enviar documento
          </button>
          <button
            type="button"
            onClick={() =>
              document.getElementById("document-records")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              })
            }
            className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-xs font-extrabold text-teal-dark transition hover:bg-teal-soft"
          >
            Histórico
          </button>
        </div>
      </header>

      <section aria-label="Resumo de documentos" className="mt-5 grid gap-3 sm:grid-cols-2">
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
          <div className="h-1 bg-brand-orange" />
          <div className="p-3">
            <div className="text-xs font-semibold text-muted">Pendentes</div>
            <div className="mt-1 text-xl font-extrabold">{pendingCount}</div>
          </div>
        </article>
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
          <div className="h-1 bg-brand-teal" />
          <div className="p-3">
            <div className="text-xs font-semibold text-muted">Validados</div>
            <div className="mt-1 text-xl font-extrabold">{approvedCount}</div>
          </div>
        </article>
      </section>

      <section
        id="document-records"
        className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-extrabold">Registros</h2>
          <span className="text-xs text-muted">{records.length} itens</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-152 border-collapse text-left text-xs">
            <thead className="bg-slate-100 text-[0.65rem] font-bold text-muted">
              <tr>
                <th scope="col" className="px-3 py-3">
                  Documento
                </th>
                <th scope="col" className="px-3 py-3">
                  Arquivo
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
              {records.map((record) => {
                const approved = record.status === "Aprovado" || record.status === "Validado"
                const status = approved ? "Aprovado" : record.status
                return (
                  <tr key={record.id} className="border-t border-slate-200">
                    <td className="px-3 py-3">{documentLabel(record.document)}</td>
                    <td className="max-w-64 truncate px-3 py-3">{record.file}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[0.65rem] font-extrabold ${
                          status === "Recusado"
                            ? "bg-rose-100 text-rose-800"
                            : status === "Pendente"
                              ? "bg-orange-soft text-orange-dark"
                              : "bg-teal-soft text-teal-dark"
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      {status === "Recusado" ? (
                        <button
                          type="button"
                          onClick={() => startResubmission(record)}
                          className="font-bold text-teal-dark underline underline-offset-2"
                        >
                          Ver motivo / reenviar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPreviewDocument(record)}
                          className="font-bold text-teal-dark underline underline-offset-2"
                        >
                          Visualizar
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
              {records.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-8 text-center text-xs text-muted">
                    Nenhum documento enviado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section
        ref={formRef}
        className="mt-3 scroll-mt-24 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="text-sm font-extrabold">
              {editingDocument ? "Reenviar para análise" : "Enviar para análise"}
            </h2>
          </div>
          <span className="text-xs text-muted">Documento de identificação</span>
        </div>
        <form onSubmit={submitDocument} className="p-4">
          {editingDocument && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs">
              <div className="font-extrabold text-rose-900">Motivo da recusa</div>
              <p className="mt-1 leading-5 text-rose-800">
                {editingDocument.refusalReason?.trim() ||
                  "A Secretaria recusou este documento. Envie um novo arquivo para análise."}
              </p>
            </div>
          )}
          <div className="grid gap-4">
            <label className="block max-w-md">
              <span className="field-label text-xs">Tipo</span>
              <select
                value={documentType}
                onChange={(event) => setDocumentType(event.target.value)}
                className="compact-input"
              >
                <option value="">Selecione o tipo</option>
                <option value="Identidade">Identidade</option>
                <option value="CNH">CNH</option>
              </select>
            </label>
            <label className="block">
              <span className="field-label text-xs">Arquivo</span>
              <span className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 p-2 text-xs">
                <span className="relative shrink-0 overflow-hidden rounded border border-slate-300 bg-white px-2 py-1 font-semibold">
                  Escolher arquivo
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    aria-label="Escolher arquivo"
                    className="absolute inset-0 cursor-pointer opacity-0"
                    onChange={(event) => selectFile(event.currentTarget.files?.[0])}
                  />
                </span>
                <span className="min-w-0 truncate">
                  {selectedFile?.name ?? "Nenhum arquivo escolhido"}
                </span>
              </span>
              <span className="mt-1 block text-[0.65rem] text-muted">
                Formatos aceitos: PDF, JPG, JPEG e PNG.
              </span>
            </label>
          </div>
          {error && (
            <p role="alert" className="mt-3 text-xs font-semibold text-rose-800">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-wrap-reverse items-center justify-end gap-2">
            <button
              type="button"
              onClick={clearForm}
              disabled={busy}
              className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-xs font-bold transition hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="h-10 rounded-lg bg-orange-dark px-4 text-xs font-extrabold text-white transition hover:bg-brand-orange disabled:opacity-60"
            >
              {busy
                ? "Enviando…"
                : editingDocument
                  ? "Reenviar para análise"
                  : "Enviar para análise"}
            </button>
          </div>
        </form>
      </section>

      {previewDocument && (
        <ModalFrame label="Visualizar documento" onClose={() => setPreviewDocument(null)}>
          <section className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold">
                  {documentLabel(previewDocument.document)}
                </h2>
                <p className="mt-1 break-all text-xs text-muted">{previewDocument.file}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDocument(null)}
                className="secondary-button h-9 px-3 text-xs"
              >
                Fechar
              </button>
            </div>
            <div className="mt-5 flex min-h-48 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
              <DemoFilePreview fileId={previewDocument.fileId} name={previewDocument.file} />
            </div>
          </section>
        </ModalFrame>
      )}
    </div>
  )
}
