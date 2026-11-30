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

export function SystemSettingsPage() {
  const [saved, setSaved] = useState(false)
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Governança da plataforma"
        title="Configuração geral"
        description="Controle parâmetros institucionais, contas administrativas, segurança e regras acadêmicas."
        action={<span className="badge badge-orange">Administrador</span>}
      />
      <div className="mt-8">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setSaved(true)
          }}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
        >
          <h2 className="text-lg font-extrabold">Parâmetros institucionais</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="field-label">Nome da instituição</span>
              <input
                defaultValue="Escola de Saúde Pública de Fortaleza"
                className="standalone-input"
              />
            </label>
            <label>
              <span className="field-label">E-mail de suporte</span>
              <input defaultValue="espfor@sms.fortaleza.ce.gov.br" className="standalone-input" />
            </label>
            <label>
              <span className="field-label">Telefone</span>
              <input defaultValue="0800.285.0880" className="standalone-input" />
            </label>
            <label>
              <span className="field-label">Frequência mínima</span>
              <input type="number" defaultValue="75" className="standalone-input" />
            </label>
            <label>
              <span className="field-label">Média mínima</span>
              <input type="number" step="0.1" defaultValue="7.0" className="standalone-input" />
            </label>
            <label className="sm:col-span-2">
              <span className="field-label">Tempo de expiração da sessão</span>
              <select className="standalone-input">
                <option>30 minutos</option>
                <option>1 hora</option>
                <option>4 horas</option>
              </select>
            </label>
          </div>
          <div className="mt-6 flex items-center justify-end gap-4">
            {saved && (
              <span className="text-xs font-bold text-teal-dark">Configurações salvas</span>
            )}
            <button className="primary-button sm:w-auto">Salvar parâmetros</button>
          </div>
        </form>
      </div>
      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          [
            "Segurança e auditoria",
            "Logs de acesso, tentativas inválidas e alterações críticas.",
            "lock",
          ],
          ["Integrações", "E-mail, armazenamento de arquivos e serviços institucionais.", "grid"],
          [
            "Políticas acadêmicas",
            "Critérios padrão de frequência, nota e certificação.",
            "certificate",
          ],
        ].map(([title, description, icon]) => (
          <article
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
          >
            <span className="card-icon bg-teal-soft text-brand-teal">
              <Icon name={icon as IconName} />
            </span>
            <h3 className="mt-4 text-sm font-extrabold">{title}</h3>
            <p className="mt-2 text-xs leading-5 text-muted">{description}</p>
          </article>
        ))}
      </section>
      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        {[
          [
            "Monitoramento",
            "Acompanhe disponibilidade, integrações, capacidade de suporte e indicadores operacionais em tempo real.",
            "100% dos serviços operacionais",
          ],
          [
            "Relatórios",
            "Configure parâmetros institucionais para extrações de adesão, evasão, desempenho e conclusão.",
            "Indicadores ESPFOR e CORES",
          ],
          [
            "Segurança",
            "Aplique retenção, privacidade LGPD, integridade dos dados e trilhas de auditoria administrativa.",
            "LGPD monitorada · Auditoria ativa",
          ],
        ].map(([title, description, indicator]) => (
          <article
            key={title}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card"
          >
            <h2 className="text-lg font-extrabold">{title}</h2>
            <p className="mt-3 text-xs leading-5 text-muted">{description}</p>
            <div className="mt-5 rounded-xl bg-teal-soft p-3 text-xs font-extrabold text-teal-dark">
              {indicator}
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
