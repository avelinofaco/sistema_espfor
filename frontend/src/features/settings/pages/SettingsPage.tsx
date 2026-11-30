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

export function SettingsPage({
  user,
  onUpdate,
}: {
  user: SessionUser
  onUpdate: (user: SessionUser) => void
}) {
  const [name, setName] = useState(user.name)
  const [saved, setSaved] = useState(false)
  const [photo, setPhoto] = useState<string | null>(null)
  const [darkMode, setDarkMode] = useState(document.documentElement.dataset.theme === "dark")
  function submit(event: FormEvent) {
    event.preventDefault()
    onUpdate({ ...user, name })
    setSaved(true)
  }
  return (
    <div className="mx-auto max-w-4xl">
      <style>{`html[data-theme="dark"] body{background:#10222f;color:#f8fafc}html[data-theme="dark"] .bg-white{background-color:#1b3040!important}html[data-theme="dark"] .bg-canvas,html[data-theme="dark"] .bg-slate-50,html[data-theme="dark"] .bg-slate-100{background-color:#142936!important}html[data-theme="dark"] .text-ink{color:#f8fafc!important}html[data-theme="dark"] .text-muted{color:#a9bac5!important}html[data-theme="dark"] .border-slate-200,html[data-theme="dark"] .border-slate-100{border-color:#304958!important}`}</style>
      <PageHeading
        eyebrow="Minha conta"
        title="Configurações do perfil"
        description="Atualize seus dados pessoais, preferências e informações de acesso."
        action={<span className="badge badge-teal">{user.profile}</span>}
      />
      <form
        onSubmit={submit}
        className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
      >
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <span className="flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-teal-soft text-xl font-extrabold text-brand-teal">
            {photo ? (
              <img src={photo} alt={`Foto de ${user.name}`} className="size-full object-cover" />
            ) : (
              user.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
            )}
          </span>
          <div>
            <h2 className="text-lg font-extrabold">{user.name}</h2>
            <p className="mt-1 text-xs text-muted">{user.profile} · Conta ativa</p>
          </div>
          <label className="ml-auto cursor-pointer rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-ink">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) setPhoto(URL.createObjectURL(file))
              }}
            />
            Atualizar foto
          </label>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label>
            <span className="field-label">Nome completo</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="standalone-input"
            />
          </label>
          <label>
            <span className="field-label">E-mail</span>
            <input
              type="email"
              defaultValue={`${user.name.toLowerCase().replace(/\s+/g, ".")}@esfor.edu.br`}
              className="standalone-input"
            />
          </label>
          <label>
            <span className="field-label">Telefone</span>
            <input placeholder="(85) 99999-9999" className="standalone-input" />
          </label>
          <label>
            <span className="field-label">Perfil de acesso</span>
            <input disabled value={user.profile} className="standalone-input opacity-60" />
          </label>
        </div>
        <div className="mt-7 flex items-center justify-end gap-4">
          {saved && <span className="text-xs font-bold text-teal-dark">Alterações salvas</span>}
          <button className="primary-button sm:w-auto">
            Salvar alterações <Icon name="check" className="size-5" />
          </button>
        </div>
      </form>
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex items-center justify-between gap-5">
          <div>
            <h2 className="text-base font-extrabold">Aparência</h2>
            <p className="mt-1 text-xs text-muted">Escolha entre o modo claro e o modo escuro.</p>
          </div>
          <button
            onClick={() => {
              const next = !darkMode
              setDarkMode(next)
              document.documentElement.dataset.theme = next ? "dark" : "light"
            }}
            className={`flex h-11 items-center gap-3 rounded-full px-4 text-xs font-extrabold ${
              darkMode ? "bg-ink text-white" : "bg-slate-100 text-ink"
            }`}
          >
            <span
              className={`size-5 rounded-full ${darkMode ? "bg-brand-orange" : "bg-brand-teal"}`}
            />
            {darkMode ? "Modo escuro" : "Modo claro"}
          </button>
        </div>
      </section>
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="text-base font-extrabold">Segurança</h2>
        <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-bold">Senha de acesso</div>
            <div className="mt-1 text-xs text-muted">Última alteração há 45 dias</div>
          </div>
          <button className="secondary-button h-10 text-xs">Alterar senha</button>
        </div>
      </section>
    </div>
  )
}
