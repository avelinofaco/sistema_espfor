import { useState, type FormEvent } from "react"
import type { AuthAccount } from "@/features/auth/identity"
import { Icon } from "@/shared/ui/Icon"
import { ModalFrame } from "@/shared/ui/ModalFrame"
import { PageHeading } from "@/shared/ui/PageHeading"
import {
  changeAccountAccess,
  createInstitutionalAccount,
  listAuthAccounts,
  requestAccessReset,
  type InstitutionalProfile,
} from "../services"

export function AdminUserManagementPage() {
  const [accounts, setAccounts] = useState(() => listAuthAccounts())
  const [query, setQuery] = useState("")
  const [profile, setProfile] = useState("")
  const [status, setStatus] = useState("")
  const [creating, setCreating] = useState(false)
  const [confirmBlock, setConfirmBlock] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const selected = accounts.find((account) => account.userId === selectedId)
  const filtered = accounts.filter((account) => {
    const search = query.trim().toLocaleLowerCase("pt-BR")
    return (
      (!search || `${account.name} ${account.email}`.toLocaleLowerCase("pt-BR").includes(search)) &&
      (!profile || account.profile === profile) &&
      (!status || account.status === status)
    )
  })
  function closeModal() {
    setCreating(false)
    setConfirmBlock(false)
    setResetting(false)
    setSelectedId(null)
    setError("")
  }
  function run(action: () => void, success: string) {
    try {
      action()
      setAccounts(listAuthAccounts())
      setError("")
      setMessage(success)
      return true
    } catch (err) {
      setMessage("")
      setError(err instanceof Error ? err.message : "Não foi possível concluir a ação.")
      return false
    }
  }
  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    if (
      run(
        () =>
          createInstitutionalAccount("Administrador", {
            name: String(values.get("name") ?? ""),
            email: String(values.get("email") ?? ""),
            profile: String(values.get("profile")) as InstitutionalProfile,
          }),
        "Conta institucional criada com sucesso.",
      )
    )
      closeModal()
  }
  const columns = [
    {
      key: "name",
      label: "Nome",
      render: (account: AuthAccount) => <span className="font-bold text-ink">{account.name}</span>,
    },
    { key: "profile", label: "Perfil", render: (account: AuthAccount) => account.profile },
    { key: "email", label: "E-mail", render: (account: AuthAccount) => account.email },
    {
      key: "status",
      label: "Situação",
      render: (account: AuthAccount) => (
        <span className={`badge ${account.status === "Ativo" ? "badge-teal" : "badge-orange"}`}>
          {account.status}
        </span>
      ),
    },
    {
      key: "action",
      label: "Ação",
      render: (account: AuthAccount) => (
        <button
          type="button"
          className="font-bold text-teal-dark underline"
          onClick={() => {
            setError("")
            setMessage("")
            setSelectedId(account.userId)
          }}
        >
          Gerenciar<span className="sr-only"> {account.name}</span>
        </button>
      ),
    },
  ]
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Administração de acessos"
        title="Gestão de Usuários"
        description="Gerencie contas institucionais e acessos dos usuários."
        action={null}
      />
      <div className="mt-6">
        <button
          type="button"
          className="primary-button sm:w-auto"
          onClick={() => {
            setError("")
            setMessage("")
            setCreating(true)
          }}
        >
          Nova conta
        </button>
      </div>
      {message && (
        <p role="status" className="mt-5 rounded-xl bg-teal-soft p-3 text-sm text-teal-dark">
          {message}
        </p>
      )}
      {error && !creating && !selected && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">Registros</h2>
          <span className="text-xs text-muted">{filtered.length} usuário(s)</span>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,2fr)_1fr_1fr]">
          <label>
            <span className="field-label">Pesquisar por nome ou e-mail</span>
            <input
              className="standalone-input"
              type="search"
              placeholder="Buscar usuário"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label>
            <span className="field-label">Perfil</span>
            <select
              className="standalone-input"
              value={profile}
              onChange={(event) => setProfile(event.target.value)}
            >
              <option value="">Todos os perfis</option>
              {[
                "Aluno",
                "Professor",
                "Coordenador",
                "Secretária",
                "Administrador",
                "Facilitador",
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="field-label">Situação</span>
            <select
              className="standalone-input"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">Todas as situações</option>
              {["Ativo", "Bloqueado", "Pendente", "Recusado"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-5">
          <div className="overflow-hidden rounded-2xl border border-slate-100">
            <div
              className="overflow-x-auto"
              role="region"
              aria-label="Usuários do sistema"
              tabIndex={0}
            >
              <table className="w-full min-w-[700px] table-fixed text-left text-sm">
                <caption className="sr-only">Usuários do sistema</caption>
                <colgroup>
                  <col className="w-[23%]" />
                  <col className="w-[15%]" />
                  <col className="w-[30%]" />
                  <col className="w-[15%]" />
                  <col className="w-[17%]" />
                </colgroup>
                <thead className="bg-slate-50 text-xs text-muted">
                  <tr>
                    {columns.map((column) => (
                      <th key={column.key} scope="col" className="px-5 py-4 font-bold">
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((account) => (
                    <tr
                      key={account.userId}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                    >
                      {columns.map((column) => (
                        <td key={column.key} className="break-words px-5 py-4">
                          {column.render(account)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {filtered.length === 0 && (
            <p className="py-6 text-center text-sm text-muted">Nenhum usuário encontrado.</p>
          )}
        </div>
      </section>
      {creating && (
        <ModalFrame label="Nova conta institucional" onClose={closeModal}>
          <form
            onSubmit={create}
            className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-card sm:p-8"
          >
            <h2 className="text-lg font-extrabold">Nova conta institucional</h2>
            <p className="mt-2 text-sm text-muted">Preencha os dados para criar uma conta.</p>
            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="field-label">Nome completo</span>
                <input name="name" required autoFocus className="standalone-input" />
              </label>
              <label className="block">
                <span className="field-label">E-mail institucional</span>
                <input name="email" required type="email" className="standalone-input" />
              </label>
              <label className="block">
                <span className="field-label">Perfil</span>
                <select name="profile" className="standalone-input">
                  <option>Coordenador</option>
                  <option>Secretária</option>
                  <option>Administrador</option>
                </select>
              </label>
            </div>
            {error && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className="secondary-button" onClick={closeModal}>
                Cancelar
              </button>
              <button className="primary-button sm:w-auto">Criar conta</button>
            </div>
          </form>
        </ModalFrame>
      )}
      {selected && (
        <ModalFrame label={`Gerenciar ${selected.name}`} onClose={closeModal} closeOnBackdrop>
          <div className="relative w-full max-w-xl rounded-3xl bg-white p-6 shadow-card sm:p-8">
            <button
              type="button"
              aria-label="Fechar"
              className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-xl bg-slate-100 text-ink transition hover:bg-slate-200"
              onClick={closeModal}
            >
              <svg
                aria-hidden="true"
                className="size-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
            {resetting ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  if (
                    run(
                      () => requestAccessReset("Administrador", selected.userId),
                      `Simulação de redefinição de acesso de ${selected.name} concluída. Nenhum dado foi alterado.`,
                    )
                  )
                    closeModal()
                }}
              >
                <h2 className="pr-10 text-lg font-extrabold">Redefinir acesso</h2>
                <p className="mt-2 text-sm text-muted">
                  Simulação para {selected.name}. Os dados preenchidos não serão salvos.
                </p>
                <label className="mt-5 block">
                  <span className="field-label">Perfil</span>
                  <select className="standalone-input" defaultValue={selected.profile}>
                    {[
                      "Aluno",
                      "Professor",
                      "Coordenador",
                      "Secretária",
                      "Administrador",
                      "Facilitador",
                    ].map((profile) => (
                      <option key={profile}>{profile}</option>
                    ))}
                  </select>
                </label>
                <label className="mt-4 block">
                  <span className="field-label">Nova senha</span>
                  <input
                    className="standalone-input"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Digite uma senha para simulação"
                  />
                </label>
                <p className="mt-3 text-xs text-muted">
                  Esta ação não altera o perfil ou a senha e não envia e-mail.
                </p>
                {error && (
                  <p role="alert" className="mt-4 text-sm text-red-700">
                    {error}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                      setResetting(false)
                      setError("")
                    }}
                  >
                    Voltar
                  </button>
                  <button className="primary-button sm:w-auto">Confirmar simulação</button>
                </div>
              </form>
            ) : confirmBlock ? (
              <>
                <span className="card-icon bg-orange-soft text-orange-dark">
                  <Icon name="lock" />
                </span>
                <h2 className="mt-5 text-lg font-extrabold">Bloquear acesso?</h2>
                <p className="mt-3 text-sm leading-6 text-muted">
                  Tem certeza de que deseja bloquear o acesso de{" "}
                  <strong className="text-ink">{selected.name}</strong>? Essa pessoa não poderá
                  entrar no sistema até que o acesso seja reativado.
                </p>
                {error && (
                  <p role="alert" className="mt-4 text-sm text-red-700">
                    {error}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                      setConfirmBlock(false)
                      setError("")
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="h-14 rounded-2xl bg-red-700 px-6 text-sm font-extrabold text-white transition hover:bg-red-800"
                    onClick={() => {
                      if (
                        run(
                          () => changeAccountAccess("Administrador", selected.userId, true),
                          "Acesso bloqueado.",
                        )
                      )
                        closeModal()
                    }}
                  >
                    Sim, bloquear
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-lg font-extrabold">Gerenciar usuário</h2>
                <div className="mt-5 space-y-2 text-sm">
                  <p>
                    <strong>Nome:</strong> {selected.name}
                  </p>
                  <p className="break-all">
                    <strong>E-mail:</strong> {selected.email}
                  </p>
                  <p>
                    <strong>Perfil:</strong> {selected.profile}
                  </p>
                  <p>
                    <strong>Situação:</strong> {selected.status}
                  </p>
                </div>
                {error && (
                  <p role="alert" className="mt-4 text-sm text-red-700">
                    {error}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                      setError("")
                      setResetting(true)
                    }}
                  >
                    Redefinir acesso
                  </button>
                  {(selected.status === "Ativo" || selected.status === "Bloqueado") && (
                    <button
                      type="button"
                      className={
                        selected.status === "Ativo"
                          ? "h-14 rounded-2xl bg-red-700 px-6 text-sm font-extrabold text-white transition hover:bg-red-800"
                          : "secondary-button"
                      }
                      onClick={() => {
                        if (selected.status === "Ativo") {
                          setError("")
                          setConfirmBlock(true)
                        } else if (
                          run(
                            () => changeAccountAccess("Administrador", selected.userId, false),
                            "Acesso reativado.",
                          )
                        )
                          closeModal()
                      }}
                    >
                      {selected.status === "Bloqueado" ? "Reativar acesso" : "Bloquear acesso"}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </ModalFrame>
      )}
    </div>
  )
}
