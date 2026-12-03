import { useState, type ChangeEvent, type FormEvent } from "react"
import { ModalFrame } from "@/shared/ui/ModalFrame"
import { PageHeading } from "@/shared/ui/PageHeading"
import {
  getInstitutionalSettings,
  saveInstitutionalSettings,
  institutionalNameMaxLength,
  institutionalAcronymMaxLength,
} from "../services"
import type { InstitutionalSettings } from "../types"

export function SystemSettingsPage() {
  const [settings, setSettings] = useState(getInstitutionalSettings)
  const [confirmation, setConfirmation] = useState<{
    before: InstitutionalSettings
    after: InstitutionalSettings
  } | null>(null)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  function update(field: keyof InstitutionalSettings, value: string) {
    setSettings((current) => ({ ...current, [field]: value }))
    setMessage("")
    setError("")
  }
  function selectLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith("image/") || file.size > 500 * 1024) {
      setError("Escolha uma imagem de até 500 KB.")
      event.target.value = ""
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") update("logo", reader.result)
    }
    reader.onerror = () => setError("Não foi possível ler a imagem.")
    reader.readAsDataURL(file)
    event.target.value = ""
  }
  function cancelConfirmation() {
    const saved = getInstitutionalSettings()
    setSettings((current) => ({ ...current, name: saved.name, acronym: saved.acronym }))
    setConfirmation(null)
    setError("")
  }
  function save(next: InstitutionalSettings) {
    try {
      saveInstitutionalSettings("Administrador", next)
      setSettings(getInstitutionalSettings())
      setConfirmation(null)
      setError("")
      setMessage("Parâmetros institucionais salvos com sucesso.")
    } catch (err) {
      setMessage("")
      setError(err instanceof Error ? err.message : "Não foi possível salvar os parâmetros.")
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (
      !settings.name.trim() ||
      !settings.acronym.trim() ||
      !settings.email.trim() ||
      !settings.managerName.trim()
    ) {
      setError("Informe nome, sigla, e-mail e responsável.")
      return
    }
    const before = getInstitutionalSettings()
    if (settings.name.trim() !== before.name || settings.acronym.trim() !== before.acronym) {
      setError("")
      setConfirmation({ before, after: { ...settings } })
    } else save(settings)
  }
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Administração"
        title="Parâmetros institucionais"
        description="Defina os dados da instituição utilizados nos documentos."
        action={null}
      />
      <form
        onSubmit={submit}
        className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
      >
        <section className="mb-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Logo institucional</h2>
          <p className="mt-2 text-sm text-muted">
            Escolha a imagem que representará a instituição na interface.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-5">
            <div className="flex h-32 w-48 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-3">
              {settings.logo ? (
                <img
                  src={settings.logo}
                  alt="Prévia da logo institucional"
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-center text-sm text-muted">Nenhuma logo selecionada</span>
              )}
            </div>
            <div className="space-y-3">
              <label className="secondary-button inline-flex cursor-pointer items-center justify-center">
                {settings.logo ? "Alterar imagem" : "Selecionar imagem"}
                <input type="file" accept="image/*" onChange={selectLogo} className="sr-only" />
              </label>
              {settings.logo && (
                <button
                  type="button"
                  className="ml-3 text-sm font-bold text-red-700 underline"
                  onClick={() => update("logo", "")}
                >
                  Remover
                </button>
              )}
              <p className="text-xs text-muted">
                Imagem de até 500 KB. Salve para aplicar a alteração.
              </p>
            </div>
          </div>
        </section>
        <h2 className="text-lg font-extrabold">Informações institucionais</h2>
        <p className="mt-2 text-sm text-muted">Os campos marcados com * são obrigatórios.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label>
            <span className="field-label">Nome oficial *</span>
            <input
              required
              className="standalone-input"
              value={settings.name}
              maxLength={institutionalNameMaxLength}
              onChange={(e) => update("name", e.target.value)}
            />
            <span className="mt-1 block text-right text-xs text-muted">
              {settings.name.length}/{institutionalNameMaxLength}
            </span>
          </label>
          <label>
            <span className="field-label">Sigla *</span>
            <input
              required
              className="standalone-input"
              value={settings.acronym}
              maxLength={institutionalAcronymMaxLength}
              onChange={(e) => update("acronym", e.target.value)}
            />
            <span className="mt-1 block text-right text-xs text-muted">
              {settings.acronym.length}/{institutionalAcronymMaxLength}
            </span>
          </label>
          <label className="sm:col-span-2">
            <span className="field-label">Endereço</span>
            <input
              className="standalone-input"
              value={settings.address}
              onChange={(e) => update("address", e.target.value)}
            />
          </label>
          <label>
            <span className="field-label">E-mail de contato *</span>
            <input
              required
              type="email"
              className="standalone-input"
              value={settings.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </label>
          <label>
            <span className="field-label">Telefone</span>
            <input
              type="tel"
              className="standalone-input"
              value={settings.phone}
              onChange={(e) => update("phone", e.target.value)}
            />
          </label>
          <label>
            <span className="field-label">Responsável / gestor *</span>
            <input
              required
              className="standalone-input"
              value={settings.managerName}
              onChange={(e) => update("managerName", e.target.value)}
            />
          </label>
          <label>
            <span className="field-label">Cargo do responsável</span>
            <input
              className="standalone-input"
              value={settings.managerRole}
              onChange={(e) => update("managerRole", e.target.value)}
            />
          </label>
          <label className="sm:col-span-2">
            <span className="field-label">Cabeçalho base dos documentos</span>
            <textarea
              className="form-textarea"
              value={settings.header}
              onChange={(e) => update("header", e.target.value)}
            />
          </label>
          <label className="sm:col-span-2">
            <span className="field-label">Rodapé base dos documentos</span>
            <textarea
              className="form-textarea"
              value={settings.footer}
              onChange={(e) => update("footer", e.target.value)}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="mt-5 text-sm font-bold text-teal-dark">
            {message}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setSettings(getInstitutionalSettings())
              setError("")
              setMessage("")
            }}
          >
            Cancelar
          </button>
          <button className="primary-button sm:w-auto">Salvar parâmetros</button>
        </div>
      </form>
      {confirmation && (
        <ModalFrame label="Confirmar alteração institucional" onClose={cancelConfirmation}>
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-card sm:p-8">
            <h2 className="text-lg font-extrabold">Alterar dados da instituição?</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Você tem certeza que deseja alterar{" "}
              {confirmation.before.name !== confirmation.after.name.trim() &&
              confirmation.before.acronym !== confirmation.after.acronym.trim()
                ? "o nome e a sigla"
                : confirmation.before.name !== confirmation.after.name.trim()
                  ? "o nome"
                  : "a sigla"}{" "}
              da instituição?
            </p>
            <div className="mt-5 space-y-4 text-sm">
              {confirmation.before.name !== confirmation.after.name.trim() && (
                <div>
                  <p className="font-bold">Nome oficial</p>
                  <p className="mt-1 break-words text-muted">Atual: {confirmation.before.name}</p>
                  <p className="mt-1 break-words">Novo: {confirmation.after.name.trim()}</p>
                </div>
              )}
              {confirmation.before.acronym !== confirmation.after.acronym.trim() && (
                <div>
                  <p className="font-bold">Sigla</p>
                  <p className="mt-1 break-words text-muted">
                    Atual: {confirmation.before.acronym}
                  </p>
                  <p className="mt-1 break-words">Nova: {confirmation.after.acronym.trim()}</p>
                </div>
              )}
            </div>
            {error && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className="secondary-button" onClick={cancelConfirmation}>
                Cancelar
              </button>
              <button
                type="button"
                className="primary-button sm:w-auto"
                onClick={() => save(confirmation.after)}
              >
                Confirmar alterações
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  )
}
