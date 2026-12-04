import { useState, type FormEvent } from "react"
import { ModalFrame } from "@/shared/ui/ModalFrame"
import { DocumentModelPreview } from "./DocumentModelPreview"
import type { ModelDialogState, ModelDraft } from "./documentArchiveTypes"

export function DocumentModelDialog({
  dialog,
  onClose,
  onSave,
}: {
  dialog: Exclude<ModelDialogState, null>
  onClose: () => void
  onSave: (draft: ModelDraft) => Promise<void>
}) {
  const [name, setName] = useState(dialog.model?.name ?? "")
  const [type, setType] = useState<"Declaração" | "Certificado">(dialog.model?.type ?? "Declaração")
  const [baseFile, setBaseFile] = useState<File | null>(null)
  const [header, setHeader] = useState(dialog.model?.header ?? "")
  const [footer, setFooter] = useState(dialog.model?.footer ?? "")
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const isReadOnly = dialog.mode === "view"

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isReadOnly || saving) return
    setSaving(true)
    setSaveError("")
    try {
      await onSave({
        name: name.trim(),
        type,
        baseFile: baseFile ?? undefined,
        header: header.trim(),
        footer: footer.trim(),
      })
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Não foi possível salvar o modelo.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <ModalFrame
      label={isReadOnly ? "Visualizar modelo" : "Salvar modelo"}
      onClose={onClose}
      closeOnBackdrop
    >
      <section
        className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl"
        style={{ maxWidth: "27rem" }}
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-3 py-3">
          <h2 className="text-sm font-extrabold">
            {isReadOnly ? "Visualizar modelo" : "Salvar modelo"}
          </h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="flex size-7 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-ink transition hover:bg-slate-50"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none">
              <path
                d="m4 4 8 8m0-8-8 8"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.5"
              />
            </svg>
          </button>
        </header>

        <form onSubmit={submit} className="space-y-2 p-3">
          <DocumentModelPreview
            file={baseFile ?? undefined}
            fileId={baseFile ? undefined : dialog.model?.baseFileId}
          />

          <div className="grid gap-2 sm:grid-cols-2">
            <label>
              <span
                className="block text-xs font-bold"
                style={{ fontSize: "0.65rem", marginBottom: "0.4375rem" }}
              >
                Nome do modelo
              </span>
              <input
                required
                autoFocus={!isReadOnly}
                disabled={isReadOnly}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
                style={{ height: "1.625rem", fontSize: "0.7rem" }}
                placeholder="Digite aqui"
              />
            </label>
            <label>
              <span
                className="block text-xs font-bold"
                style={{ fontSize: "0.65rem", marginBottom: "0.4375rem" }}
              >
                Tipo
              </span>
              <select
                disabled={isReadOnly}
                value={type}
                onChange={(event) => {
                  const value = event.target.value
                  if (value === "Declaração" || value === "Certificado") setType(value)
                }}
                className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
                style={{ height: "1.625rem", fontSize: "0.7rem" }}
              >
                <option>Declaração</option>
                <option>Certificado</option>
              </select>
            </label>
          </div>

          <div className="block">
            <span
              className="block text-xs font-bold"
              style={{ fontSize: "0.65rem", marginBottom: "0.4375rem" }}
            >
              Arquivo base
            </span>
            <div
              className="flex h-8 min-w-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-1.5"
              style={{ paddingInline: "0.5rem" }}
            >
              <input
                id="document-model-base-file"
                type="file"
                accept=".pdf,.doc,.docx,.odt,.png,.jpg,.jpeg,.webp"
                disabled={isReadOnly}
                onChange={(event) => setBaseFile(event.currentTarget.files?.[0] ?? null)}
                className="sr-only"
              />
              <label
                htmlFor="document-model-base-file"
                className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md border border-slate-300 bg-slate-100 px-2 text-xs font-semibold text-ink transition hover:bg-slate-200 ${
                  isReadOnly ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                }`}
                style={{
                  fontSize: "0.65rem",
                  height: "1.5rem",
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                }}
              >
                Escolher arquivo
              </label>
              <span
                className="min-w-0 truncate text-xs text-muted"
                style={{ fontSize: "0.65rem" }}
                title={baseFile?.name ?? dialog.model?.baseFileName ?? "Nenhum arquivo escolhido"}
              >
                {baseFile?.name ?? dialog.model?.baseFileName ?? "Nenhum arquivo escolhido"}
              </span>
            </div>
          </div>

          <label className="block">
            <span
              className="block text-xs font-bold"
              style={{ fontSize: "0.65rem", marginBottom: "0.4375rem" }}
            >
              Cabeçalho
            </span>
            <textarea
              disabled={isReadOnly}
              value={header}
              onChange={(event) => setHeader(event.target.value)}
              className="h-12 min-h-12 w-full resize-y rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-ink outline-none transition focus:border-brand-teal"
              style={{ fontSize: "0.7rem" }}
              placeholder="Digite aqui"
            />
          </label>

          <label className="block">
            <span
              className="block text-xs font-bold"
              style={{ fontSize: "0.65rem", marginBottom: "0.4375rem" }}
            >
              Rodapé
            </span>
            <textarea
              disabled={isReadOnly}
              value={footer}
              onChange={(event) => setFooter(event.target.value)}
              className="h-12 min-h-12 w-full resize-y rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-ink outline-none transition focus:border-brand-teal"
              style={{ fontSize: "0.7rem" }}
              placeholder="Digite aqui"
            />
          </label>

          {saveError && (
            <p role="alert" className="text-xs font-semibold text-red-800">
              {saveError}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-ink transition hover:bg-slate-50"
              style={{ height: "2.25rem", width: "8rem", fontSize: "0.75rem" }}
            >
              {isReadOnly ? "Fechar" : "Cancelar"}
            </button>
            {!isReadOnly && (
              <button
                type="submit"
                disabled={saving}
                aria-busy={saving}
                className="inline-flex items-center justify-center rounded-lg bg-brand-orange px-3 text-xs font-extrabold text-white transition hover:bg-orange-dark disabled:cursor-wait disabled:opacity-70"
                style={{ height: "2.25rem", width: "8rem", fontSize: "0.75rem" }}
              >
                {saving ? "Salvando..." : "Salvar modelo"}
              </button>
            )}
          </div>
        </form>
      </section>
    </ModalFrame>
  )
}
