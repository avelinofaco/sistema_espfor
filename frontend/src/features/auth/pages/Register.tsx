import { useState, useSyncExternalStore, type FormEvent } from "react"
import { getDemoRevision, subscribeDemo } from "@/mocks/legacyData"
import { Brand } from "@/shared/ui/Brand"
import { Icon } from "@/shared/ui/Icon"
import type { RegistrationRequest } from "@/shared/types"
import { publicProfiles } from "../registration"
import { getRegistrationOptions, submitPublicRegistration } from "../services"

export function Register({ onBack }: { onBack: () => void }) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const [profile, setProfile] = useState<string>("Aluno")
  const [showPassword, setShowPassword] = useState(false)
  const [completed, setCompleted] = useState<RegistrationRequest | null>(null)
  const [error, setError] = useState("")
  const { units, professions } = getRegistrationOptions()
  const needsProfession = profile !== "Aluno"
  const unavailable = units.length === 0 || (needsProfession && professions.length === 0)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name) ?? "")
    try {
      const request = submitPublicRegistration({
        profile: field("profile"),
        name: field("fullName"),
        cpf: field("cpf"),
        email: field("email"),
        unitId: field("unit"),
        professionId: field("profession"),
        password: field("password"),
        confirmation: field("confirmation"),
      })
      setCompleted(request)
      window.scrollTo({ top: 0 })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível enviar o cadastro. Tente novamente.",
      )
    }
  }

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)]">
      <aside className="relative flex min-h-52 overflow-hidden bg-ink p-7 text-white sm:p-10 lg:min-h-screen lg:p-14">
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <div className="absolute -left-28 bottom-12 size-80 rounded-full border-[3rem] border-white/5" />
          <div className="absolute -bottom-60 -right-24 size-96 rounded-full border-[3rem] border-brand-orange/90" />
          <div className="pattern-grid absolute inset-0 opacity-20" />
        </div>
        <div className="relative z-10 flex w-full flex-col">
          <div className="**:text-white">
            <Brand />
          </div>
          <div className="my-auto max-w-lg py-8 lg:py-16">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
              Conhecimento para <span className="text-[#65d2c7]">cuidar de Fortaleza.</span>
            </h1>
            <p className="mt-4 text-sm leading-6 text-white/75">
              Educação que transforma a saúde pública.
            </p>
          </div>
        </div>
      </aside>
      <section className="flex min-w-0 items-center justify-center px-6 py-10 sm:px-12 lg:py-14">
        <div className="w-full max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand-teal">
            Portal ESPFOR
          </p>
          {completed ? (
            <div role="status" className="mt-6 rounded-2xl border border-slate-200 p-6 sm:p-8">
              <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-teal-soft text-brand-teal">
                <Icon name="check" className="size-6" />
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight">Cadastro enviado!</h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                Sua solicitação foi registrada e aguarda aprovação. Você só poderá acessar o portal
                após a liberação do cadastro.
              </p>
              <dl className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                <div>
                  <dt className="font-bold">Protocolo</dt>
                  <dd className="break-all">ESP-{completed.id}</dd>
                </div>
                <div>
                  <dt className="font-bold">Perfil solicitado</dt>
                  <dd>
                    {publicProfiles.find((option) => option.value === completed.profile)?.label}
                  </dd>
                </div>
                <div>
                  <dt className="font-bold">Situação</dt>
                  <dd>
                    <span className="badge badge-orange">{completed.status}</span>
                  </dd>
                </div>
              </dl>
              <button type="button" onClick={onBack} className="primary-button mt-6">
                Voltar ao login
              </button>
            </div>
          ) : (
            <>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Crie sua conta
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                Preencha seus dados e aguarde a análise de acesso.
              </p>
              <form className="mt-7 space-y-5" onSubmit={submit} onChange={() => setError("")}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="min-w-0">
                    <span className="field-label">Perfil *</span>
                    <select
                      name="profile"
                      required
                      className="standalone-input"
                      value={profile}
                      onChange={(event) => setProfile(event.target.value)}
                    >
                      {publicProfiles.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="min-w-0">
                    <span className="field-label">Nome completo *</span>
                    <input
                      name="fullName"
                      required
                      autoComplete="name"
                      className="standalone-input"
                      placeholder="Digite seu nome"
                    />
                  </label>
                  <label className="min-w-0">
                    <span className="field-label">CPF *</span>
                    <input
                      name="cpf"
                      required
                      inputMode="numeric"
                      maxLength={14}
                      className="standalone-input"
                      placeholder="000.000.000-00"
                      aria-describedby="cpf-hint"
                    />
                    <span id="cpf-hint" className="mt-1 block text-xs text-muted">
                      11 dígitos, com ou sem máscara.
                    </span>
                  </label>
                  <label className="min-w-0">
                    <span className="field-label">E-mail *</span>
                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      className="standalone-input"
                      placeholder="nome@exemplo.com"
                    />
                  </label>
                  <label className="min-w-0">
                    <span className="field-label">Unidade de saúde / setor *</span>
                    <select name="unit" required className="standalone-input" defaultValue="">
                      <option value="">Selecione</option>
                      <optgroup label="Unidades de saúde">
                        {units
                          .filter((item) => item.category === "healthUnits")
                          .map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                      </optgroup>
                      <optgroup label="Setores">
                        {units
                          .filter((item) => item.category === "sectors")
                          .map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                      </optgroup>
                    </select>
                  </label>
                  <label className="min-w-0">
                    <span className="field-label">
                      Categoria profissional {needsProfession ? "*" : "(opcional)"}
                    </span>
                    <select
                      name="profession"
                      required={needsProfession}
                      className="standalone-input"
                      defaultValue=""
                    >
                      <option value="">
                        {needsProfession ? "Selecione" : "Não se aplica / selecione"}
                      </option>
                      {professions.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="min-w-0">
                    <span className="field-label">Senha de demonstração *</span>
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      className="standalone-input"
                      placeholder="Digite uma senha demo"
                    />
                  </label>
                  <label className="min-w-0">
                    <span className="field-label">Confirmar senha *</span>
                    <input
                      name="confirmation"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      className="standalone-input"
                      placeholder="Repita a senha"
                    />
                  </label>
                </div>
                <label className="flex items-center gap-2 text-sm text-muted">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(event) => setShowPassword(event.target.checked)}
                    className="size-4 accent-brand-teal"
                  />{" "}
                  Mostrar senhas
                </label>
                <p className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-muted">
                  Ambiente de demonstração: não utilize uma senha real. A senha não será armazenada.
                  Campos com * são obrigatórios.
                </p>
                {unavailable && (
                  <p role="alert" className="rounded-xl bg-orange-soft p-3 text-sm text-ink">
                    Não há opções ativas suficientes para este perfil. Solicite ao administrador a
                    atualização das tabelas auxiliares.
                  </p>
                )}
                {error && (
                  <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={unavailable}
                  className="primary-button disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Enviar cadastro <Icon name="arrow" className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="w-full py-2 text-sm font-bold text-teal-dark underline"
                >
                  Voltar ao login
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
