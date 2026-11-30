import { can } from "@/app/router/permissions"
import { updateDemo } from "@/mocks/commands"
import { insertDemo } from "@/mocks/commands"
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

export function StudentsPage({ profile }: { profile: Profile }) {
  const [registrations, setRegistrations] = useState(() => [
    ...mockRegistrationRequests.filter(
      (item) => profile !== "Secretária" || item.profile === "Aluno",
    ),
  ])
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const pendingIds = registrations
    .filter((item) => item.status === "Pendente")
    .map((item) => item.id)
  const updateStatus = (ids: number[], status: RegistrationStatus) => {
    if (!can("registration.review", profile)) return
    mockRegistrationRequests.forEach((request) => {
      if (ids.includes(request.id) && (profile !== "Secretária" || request.profile === "Aluno")) {
        updateDemo("mockRegistrationRequests", (row) => row.id === request.id, { status })
        if (status === "Aprovado")
          insertDemo("mockEmailNotifications", {
            email: request.email,
            subject: "Cadastro ESPFOR aprovado",
            message: "Cadastro no sistema ESPFOR aprovado, realize o login.",
          })
      }
    })
    setRegistrations((current) =>
      current.map((item) => (ids.includes(item.id) ? { ...item, status } : item)),
    )
    setSelectedIds(new Set())
  }
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Gestão de identidades"
        title="Usuários e acessos"
        description="Analise as solicitações de cadastro antes de liberar o acesso ao sistema."
        action={
          <span className="badge badge-blue">
            {profile === "Secretária" ? "Visão da secretaria" : "Visão do coordenador"}
          </span>
        }
      />
      <section className="mt-8 rounded-3xl border border-brand-orange/15 bg-orange-soft/50 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold">Cadastros aguardando validação</h2>
            <p className="mt-1 text-xs text-muted">
              Confirme a identidade e o perfil solicitado antes de liberar o acesso ao sistema.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-bold">
              <input
                type="checkbox"
                checked={pendingIds.length > 0 && pendingIds.every((id) => selectedIds.has(id))}
                onChange={(event) =>
                  setSelectedIds(event.target.checked ? new Set(pendingIds) : new Set())
                }
                className="size-4 accent-[var(--color-brand-teal)]"
              />
              Marcar todos pendentes
            </label>
            <button
              disabled={!selectedIds.size}
              onClick={() => updateStatus([...selectedIds], "Aprovado")}
              className="rounded-xl bg-brand-teal px-4 py-2.5 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Aprovar selecionados
            </button>
            <button
              disabled={!selectedIds.size}
              onClick={() => updateStatus([...selectedIds], "Recusado")}
              className="rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-brand-orange disabled:cursor-not-allowed disabled:opacity-40"
            >
              Recusar selecionados
            </button>
          </div>
        </div>
        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          {registrations.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl bg-white p-4 ring-2 transition ${
                selectedIds.has(item.id) ? "ring-brand-teal" : "ring-transparent"
              }`}
            >
              <div className="flex items-start gap-3">
                {item.status === "Pendente" && (
                  <input
                    type="checkbox"
                    checked={selectedIds.has(item.id)}
                    onChange={(event) =>
                      setSelectedIds((current) => {
                        const next = new Set(current)
                        event.target.checked ? next.add(item.id) : next.delete(item.id)
                        return next
                      })
                    }
                    className="mt-0.5 size-4 accent-[var(--color-brand-teal)]"
                  />
                )}
                <div className="text-xs leading-5 text-muted">
                  <div>
                    <strong className="text-ink">Nome:</strong> {item.name}
                  </div>
                  <div>
                    <strong className="text-ink">Email:</strong> {item.email}
                  </div>
                  <div>
                    <strong className="text-ink">CPF:</strong> {item.cpf}
                  </div>
                  <div>
                    <strong className="text-ink">Perfil:</strong> {item.profile}
                  </div>
                  <div>
                    <strong className="text-ink">Profissão:</strong> {item.profession}
                  </div>
                </div>
              </div>
              {item.status === "Pendente" ? (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => updateStatus([item.id], "Aprovado")}
                    className="rounded-lg bg-brand-teal px-3 py-2 text-xs font-bold text-white"
                  >
                    Aprovar
                  </button>
                  <button
                    onClick={() => updateStatus([item.id], "Recusado")}
                    className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-muted"
                  >
                    Recusar
                  </button>
                </div>
              ) : (
                <span
                  className={`badge mt-4 inline-flex ${
                    item.status === "Aprovado" ? "badge-teal" : "badge-orange"
                  }`}
                >
                  {item.status}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
