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

export function AuditLogsPage() {
  const [actionFilter, setActionFilter] = useState("Todas as ações")
  const [userQuery, setUserQuery] = useState("")
  const [dateFilter, setDateFilter] = useState("")
  const visibleLogs = mockAuditLogs.filter(
    (log) =>
      (actionFilter === "Todas as ações" || log.action === actionFilter) &&
      (!userQuery ||
        `${log.user} ${log.profile}`
          .toLocaleLowerCase("pt-BR")
          .includes(userQuery.toLocaleLowerCase("pt-BR"))) &&
      (!dateFilter || log.date === dateFilter),
  )
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Governança e segurança"
        title="Logs de Auditoria"
        description="Consulte o histórico das ações críticas realizadas pelos perfis responsáveis na plataforma."
        action={
          <span className="badge badge-orange">{visibleLogs.length} registros encontrados</span>
        }
      />
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-center gap-3">
          <span className="card-icon bg-blue-soft text-brand-blue">
            <Icon name="search" />
          </span>
          <div>
            <h2 className="text-base font-extrabold">Filtros de auditoria</h2>
            <p className="mt-1 text-xs text-muted">
              Refine os registros por ação, responsável ou data.
            </p>
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <label>
            <span className="field-label">Tipo de ação</span>
            <select
              value={actionFilter}
              onChange={(event) => setActionFilter(event.target.value)}
              className="standalone-input"
            >
              <option>Todas as ações</option>
              <option>Aprovação de Cadastro</option>
              <option>Validação de Documento</option>
              <option>Emissão de Certificado</option>
            </select>
          </label>
          <label>
            <span className="field-label">Buscar por usuário</span>
            <span className="input-shell">
              <Icon name="search" className="size-4 text-muted" />
              <input
                value={userQuery}
                onChange={(event) => setUserQuery(event.target.value)}
                className="form-input"
                placeholder="Nome ou perfil responsável"
              />
            </span>
          </label>
          <label>
            <span className="field-label">Data</span>
            <input
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              type="date"
              className="standalone-input"
            />
          </label>
        </div>
      </section>
      <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-extrabold">Histórico de atividades</h2>
            <p className="mt-1 text-xs text-muted">
              Trilha de auditoria administrativa e acadêmica.
            </p>
          </div>
          {(actionFilter !== "Todas as ações" || userQuery || dateFilter) && (
            <button
              onClick={() => {
                setActionFilter("Todas as ações")
                setUserQuery("")
                setDateFilter("")
              }}
              className="self-start rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-bold"
            >
              Limpar filtros
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[64rem]">
            <div className="grid grid-cols-[0.8fr_1fr_1fr_1.7fr_0.6fr] gap-4 bg-slate-50 px-6 py-4 text-[0.6rem] font-extrabold uppercase tracking-wider text-muted">
              <span>Data/Hora</span>
              <span>Usuário Responsável</span>
              <span>Ação Realizada</span>
              <span>Alvo / Detalhes</span>
              <span>Status</span>
            </div>
            {visibleLogs.map((log) => (
              <div
                key={log.id}
                className="grid grid-cols-[0.8fr_1fr_1fr_1.7fr_0.6fr] items-center gap-4 border-t border-slate-100 px-6 py-4 text-xs"
              >
                <div>
                  <strong>{new Date(`${log.date}T12:00:00`).toLocaleDateString("pt-BR")}</strong>
                  <div className="mt-1 text-xs text-muted">{log.time}</div>
                </div>
                <div>
                  <strong>{log.user}</strong>
                  <div className="mt-1 text-xs text-muted">{log.profile}</div>
                </div>
                <span className="font-semibold">{log.action}</span>
                <span className="leading-5 text-muted">{log.details}</span>
                <span
                  className={`badge justify-self-start ${
                    ["Concluído", "Validado", "Emitido"].includes(log.status)
                      ? "badge-teal"
                      : "badge-orange"
                  }`}
                >
                  {log.status}
                </span>
              </div>
            ))}
            {!visibleLogs.length && (
              <div className="p-12 text-center text-xs text-muted">
                Nenhum registro corresponde aos filtros selecionados.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
