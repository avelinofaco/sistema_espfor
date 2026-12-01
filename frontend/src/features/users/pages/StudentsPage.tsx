import { useState, useSyncExternalStore, type FormEvent } from "react"
import { can } from "@/app/router/permissions"
import { getDemoRevision, subscribeDemo } from "@/mocks/legacyData"
import type { Profile, RegistrationRequest, RegistrationStatus } from "@/shared/types"
import { Badge } from "@/shared/ui/Badge"
import { Button } from "@/shared/ui/Button"
import { DataTable } from "@/shared/ui/DataTable"
import { EmptyState } from "@/shared/ui/EmptyState"
import { Input } from "@/shared/ui/Input"
import { Modal } from "@/shared/ui/Modal"
import { PageHeading } from "@/shared/ui/PageHeading"
import { Select } from "@/shared/ui/Select"
import { listRegistrationRequests, reviewRegistration } from "../services"
import {
  filterRegistrationRequests,
  registrationProfileLabel,
  type RegistrationDecision,
} from "../registrationReview"

const statuses: RegistrationStatus[] = ["Pendente", "Aprovado", "Recusado"]
const publicProfiles: Profile[] = ["Aluno", "Professor", "Facilitador"]
const tones = { Pendente: "warning", Aprovado: "success", Recusado: "error" } as const

type ModalMode = "view" | "approve" | "refuse"

function StatusBadge({ status }: { status: RegistrationStatus }) {
  return <Badge tone={tones[status]}>{status}</Badge>
}

function formatCpf(cpf: string) {
  const digits = cpf.replace(/\D/g, "")
  return digits.length === 11 ? `***.***.***-${digits.slice(-2)}` : "Não informado"
}

function formatReviewDate(value?: string) {
  if (!value) return "Não registrada"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "Não registrada" : date.toLocaleString("pt-BR")
}

export function StudentsPage({ profile }: { profile: Profile }) {
  if (!can("registration.review", profile))
    return (
      <EmptyState
        title="Acesso não autorizado"
        description="Seu perfil não pode analisar cadastros."
      />
    )
  return <RegistrationQueue key={profile} profile={profile} />
}

function RegistrationQueue({ profile }: { profile: Profile }) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const requests = listRegistrationRequests(profile)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<RegistrationStatus | "Todos">("Todos")
  const [profileFilter, setProfileFilter] = useState<Profile | "Todos">("Todos")
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [mode, setMode] = useState<ModalMode>("view")
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")
  const [feedback, setFeedback] = useState("")
  const rows = filterRegistrationRequests(requests, { query, status, profile: profileFilter })
  const selected = requests.find((row) => row.id === selectedId)

  function open(request: RegistrationRequest, nextMode: ModalMode) {
    setSelectedId(request.id)
    setMode(nextMode)
    setReason("")
    setError("")
    setFeedback("")
  }
  function close() {
    setSelectedId(null)
    setReason("")
    setError("")
  }
  function choose(nextMode: ModalMode) {
    setMode(nextMode)
    setReason("")
    setError("")
  }
  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || mode === "view") return
    setError("")
    const decision: RegistrationDecision = mode === "approve" ? "Aprovado" : "Recusado"
    try {
      const updated = reviewRegistration(profile, selected.id, decision, reason)
      setFeedback(
        decision === "Aprovado"
          ? `Cadastro de ${updated.name} aprovado. O login está liberado, salvo bloqueio administrativo.`
          : `Cadastro de ${updated.name} recusado. O motivo foi registrado.`,
      )
      close()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível registrar a decisão.")
    }
  }

  return (
    <div className="mx-auto min-w-0 max-w-7xl">
      <PageHeading
        eyebrow="Usuários e acessos"
        title="Solicitações de cadastro"
        description="Analise os cadastros e libere o acesso conforme as permissões."
        action={
          <Badge>{profile === "Secretária" ? "Visão da secretaria" : "Visão do coordenador"}</Badge>
        }
      />
      <p className="mt-4 text-sm text-muted">
        {profile === "Secretária"
          ? "A secretaria pode consultar e analisar somente solicitações de alunos."
          : "A coordenação pode analisar solicitações de alunos, professores e palestrantes."}
      </p>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {statuses.map((value) => (
          <div key={value} className="rounded-2xl border border-slate-200 bg-white p-4">
            <StatusBadge status={value} />
            <p className="mt-2 text-3xl font-extrabold text-ink">
              {requests.filter((row) => row.status === value).length}
            </p>
          </div>
        ))}
      </div>
      {feedback && (
        <p
          role="status"
          className="mt-4 rounded-xl bg-teal-soft p-4 text-sm font-semibold text-teal-dark"
        >
          {feedback}
        </p>
      )}
      <section className="mt-6 min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="text-lg font-bold">Cadastros recebidos</h2>
        <div className="mt-4 grid min-w-0 gap-3 lg:grid-cols-[2fr_1fr_1fr]">
          <Input
            label="Pesquisar"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nome ou e-mail"
          />
          <Select
            label="Situação"
            value={status}
            onChange={(event) => setStatus(event.target.value as typeof status)}
          >
            <option value="Todos">Todos os status</option>
            {statuses.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </Select>
          {profile !== "Secretária" && (
            <Select
              label="Perfil"
              value={profileFilter}
              onChange={(event) => setProfileFilter(event.target.value as typeof profileFilter)}
            >
              <option value="Todos">Todos os perfis</option>
              {publicProfiles.map((value) => (
                <option key={value} value={value}>
                  {registrationProfileLabel(value)}
                </option>
              ))}
            </Select>
          )}
        </div>
        <p className="my-4 text-sm text-muted" aria-live="polite">
          {rows.length} de {requests.length} solicitações
        </p>
        {rows.length === 0 ? (
          <EmptyState
            title="Nenhuma solicitação encontrada"
            description="Altere os filtros ou aguarde novos cadastros."
            action={
              <Button
                variant="secondary"
                className="mt-3"
                onClick={() => {
                  setQuery("")
                  setStatus("Todos")
                  setProfileFilter("Todos")
                }}
              >
                Limpar filtros
              </Button>
            }
          />
        ) : (
          <DataTable
            caption="Solicitações de cadastro"
            rows={rows}
            rowKey={(row) => String(row.id)}
            columns={[
              {
                key: "name",
                label: "Nome",
                render: (row) => <span className="font-semibold">{row.name}</span>,
              },
              {
                key: "profile",
                label: "Perfil",
                render: (row) => registrationProfileLabel(row.profile),
              },
              {
                key: "email",
                label: "E-mail",
                render: (row) => <span className="break-all">{row.email}</span>,
              },
              {
                key: "status",
                label: "Situação",
                render: (row) => <StatusBadge status={row.status} />,
              },
              {
                key: "actions",
                label: "Ações",
                render: (row) => (
                  <div className="flex min-w-48 flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      className="h-9 px-3 text-xs"
                      aria-label={`Visualizar cadastro de ${row.name}`}
                      onClick={() => open(row, "view")}
                    >
                      Visualizar
                    </Button>
                    {row.status === "Pendente" && (
                      <>
                        <Button
                          className="h-9 w-auto px-3 text-xs"
                          aria-label={`Aprovar cadastro de ${row.name}`}
                          onClick={() => open(row, "approve")}
                        >
                          Aprovar
                        </Button>
                        <Button
                          variant="secondary"
                          className="h-9 px-3 text-xs"
                          aria-label={`Recusar cadastro de ${row.name}`}
                          onClick={() => open(row, "refuse")}
                        >
                          Recusar
                        </Button>
                      </>
                    )}
                  </div>
                ),
              },
            ]}
          />
        )}
      </section>
      <Modal
        open={Boolean(selected)}
        title={
          mode === "approve"
            ? "Aprovar cadastro"
            : mode === "refuse"
              ? "Recusar cadastro"
              : "Detalhes da solicitação"
        }
        onClose={close}
      >
        {selected && (
          <>
            <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
              {[
                ["Nome", selected.name],
                ["Perfil", registrationProfileLabel(selected.profile)],
                ["E-mail", selected.email],
                ["CPF", formatCpf(selected.cpf)],
                ["Unidade / setor", selected.unit],
                ["Categoria profissional", selected.profession],
                ["Protocolo", `ESP-${selected.id}`],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="font-bold text-muted">{label}</dt>
                  <dd className="mt-1 wrap-break-word">{value}</dd>
                </div>
              ))}
              <div>
                <dt className="font-bold text-muted">Situação</dt>
                <dd className="mt-1">
                  <StatusBadge status={selected.status} />
                </dd>
              </div>
            </dl>
            {selected.status !== "Pendente" ? (
              <div className="mt-4 space-y-2 text-sm">
                <p>
                  <strong>Decisão registrada em:</strong> {formatReviewDate(selected.reviewedAt)}
                </p>
                <p>
                  <strong>Perfil responsável:</strong> {selected.reviewedBy ?? "Não registrado"}
                </p>
                {selected.status === "Recusado" && (
                  <p className="whitespace-pre-wrap wrap-break-word">
                    <strong>Motivo da recusa:</strong>{" "}
                    {selected.refusalReason ?? "Não registrado (cadastro anterior)."}
                  </p>
                )}
              </div>
            ) : mode === "view" ? (
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <Button variant="secondary" onClick={() => choose("refuse")}>
                  Recusar
                </Button>
                <Button onClick={() => choose("approve")}>Aprovar</Button>
              </div>
            ) : (
              <form className="mt-4 space-y-4" onSubmit={confirm}>
                {mode === "approve" ? (
                  <p className="text-sm text-muted">
                    Confirme a aprovação para liberar o acesso deste usuário pelo perfil solicitado.
                  </p>
                ) : (
                  <div>
                    <label htmlFor="registration-refusal-reason" className="field-label">
                      Motivo da recusa (obrigatório)
                    </label>
                    <textarea
                      id="registration-refusal-reason"
                      className="form-textarea"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      required
                      placeholder="Informe por que o cadastro foi recusado."
                    />
                  </div>
                )}
                {error && (
                  <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
                    {error}
                  </p>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="secondary" onClick={close}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    {mode === "approve" ? "Confirmar aprovação" : "Confirmar recusa"}
                  </Button>
                </div>
              </form>
            )}
          </>
        )}
      </Modal>
    </div>
  )
}
