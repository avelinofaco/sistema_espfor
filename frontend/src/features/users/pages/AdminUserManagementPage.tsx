import { useDemoPreference } from "@/shared/lib/useDemoPreference"
import { nextDemoId } from "@/mocks/commands"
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

export function AdminUserManagementPage() {
  const [managers, setManagers] = useDemoPreference("managers", [
    {
      id: 1,
      name: "Carla Souza",
      email: "carla@espfor.fortaleza.ce.gov.br",
      profile: "Coordenador",
      credentialState: "Configurada",
      status: "Ativa",
    },
    {
      id: 2,
      name: "Renata Lima",
      email: "renata@espfor.fortaleza.ce.gov.br",
      profile: "Secretária",
      credentialState: "Configurada",
      status: "Ativa",
    },
  ])
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Administração de acessos"
        title="Gestão de Usuários"
        description="Crie e gerencie contas institucionais, perfis de acesso e credenciais de Coordenadores, Secretárias e Administradores."
        action={<span className="badge badge-orange">Administrador</span>}
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            setManagers((current) => [
              ...current,
              {
                id: nextDemoId(),
                name: String(form.get("name")),
                email: String(form.get("email")),
                profile: String(form.get("profile")),
                credentialState: "Redefinição necessária",
                status: "Ativa",
              },
            ])
            ;(event.currentTarget as HTMLFormElement).reset()
          }}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card"
        >
          <h2 className="text-lg font-extrabold">Criar conta institucional</h2>
          <div className="mt-5 space-y-3">
            <input name="name" required className="standalone-input" placeholder="Nome completo" />
            <input
              name="email"
              required
              type="email"
              className="standalone-input"
              placeholder="E-mail institucional"
            />
            <select name="profile" className="standalone-input">
              <option>Coordenador</option>
              <option>Secretária</option>
              <option>Administrador</option>
            </select>
            <input
              name="temporaryPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              className="standalone-input"
              placeholder="Senha provisória"
            />
            <button className="primary-button">Criar conta</button>
          </div>
        </form>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-lg font-extrabold">Usuários e perfis de acesso</h2>
          <div className="mt-5 space-y-3">
            {managers.map((manager) => (
              <div key={manager.id} className="rounded-2xl border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <span className="card-icon bg-blue-soft text-brand-blue">
                    <Icon name="user" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold">{manager.name}</div>
                    <div className="mt-1 truncate text-xs text-muted">
                      {manager.email} · {manager.profile} · {manager.credentialState}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      manager.status === "Ativa" ? "badge-teal" : "badge-orange"
                    }`}
                  >
                    {manager.status}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      setManagers((current) =>
                        current.map((item) =>
                          item.id === manager.id
                            ? {
                                ...item,
                                status: item.status === "Ativa" ? "Suspensa" : "Ativa",
                              }
                            : item,
                        ),
                      )
                    }
                    className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold"
                  >
                    {manager.status === "Ativa" ? "Suspender" : "Ativar"}
                  </button>
                  <button
                    onClick={() =>
                      setManagers((current) =>
                        current.map((item) =>
                          item.id === manager.id
                            ? {
                                ...item,
                                credentialState: "Redefinição solicitada",
                              }
                            : item,
                        ),
                      )
                    }
                    className="rounded-lg bg-blue-soft px-3 py-2 text-xs font-bold text-brand-blue"
                  >
                    Redefinir credenciais
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="text-lg font-extrabold">Suporte técnico de acesso</h2>
        <p className="mt-2 text-xs leading-5 text-muted">
          Atenda solicitações de recuperação de senha, problemas de login e atualização de dados
          cadastrais.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="badge badge-orange">3 recuperações pendentes</span>
          <span className="badge badge-blue">1 atualização cadastral</span>
        </div>
      </section>
    </div>
  )
}
