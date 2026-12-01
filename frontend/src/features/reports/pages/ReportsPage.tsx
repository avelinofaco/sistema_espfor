import { OperationalReports } from "./OperationalReports"
import { ModalFrame } from "@/shared/ui/ModalFrame"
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

import { ReportData } from "./ReportData"
import { AdminReportPreview } from "./AdminReportPreview"
export function ReportsPage({ profile }: { profile: Profile }) {
  const [previous, setPrevious] = useState(false)
  if (profile !== "Administrador" && !previous)
    return <OperationalReports profile={profile} onShowPrevious={() => setPrevious(true)} />
  return (
    <>
      {profile !== "Administrador" && (
        <button className="secondary-button mb-4" onClick={() => setPrevious(false)}>
          Voltar aos relatórios acadêmicos
        </button>
      )}
      <PreviousReports profile={profile} />
    </>
  )
}

function PreviousReports({ profile }: { profile: Profile }) {
  const [reports, setReports] = useState([
    { id: 1, name: "Inscrições por curso", date: "27 ago 2024", format: "PDF" },
    {
      id: 2,
      name: "Frequência consolidada",
      date: "20 ago 2024",
      format: "PDF",
    },
  ])
  const [type, setType] = useState(profile === "Administrador" ? "Projetos" : "Projetos e cursos")
  const [periodMode, setPeriodMode] = useState("Competência")
  const [profession, setProfession] = useState("Todos")
  const [reportStatus, setReportStatus] = useState("Todos")
  const [selectedReport, setSelectedReport] = useState<(typeof reports)[number] | null>(null)

  function generate(event: FormEvent) {
    event.preventDefault()
    setReports((current) => [
      {
        id: nextDemoId(),
        name: type,
        date: new Intl.DateTimeFormat("pt-BR").format(new Date()),
        format: "PDF",
      },
      ...current,
    ])
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Dados institucionais"
        title="Relatórios"
        description="Gere informações consolidadas sobre projetos, cursos, alunos, inscrições, frequência e certificações."
        action={
          <span className="badge badge-blue">
            {profile === "Administrador" ? "Administrador" : "Coordenação e Secretaria"}
          </span>
        }
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <form
          onSubmit={generate}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card"
        >
          <span className="card-icon bg-blue-soft text-brand-blue">
            <Icon name="grid" />
          </span>
          <h2 className="mt-5 text-lg font-extrabold">Gerar novo relatório</h2>
          <p className="mt-1 text-xs text-muted">Selecione os dados e o período desejado.</p>
          <label className="mt-6 block">
            <span className="field-label">Tipo de relatório</span>
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="standalone-input"
            >
              {profile === "Administrador" ? (
                <>
                  <option>Projetos</option>
                  <option>Cursos</option>
                  <option>Alunos</option>
                  <option>Desempenho e Certificação em Cursos</option>
                  <option>Log de Auditoria e Homologação</option>
                </>
              ) : (
                <>
                  <option>Projetos e cursos</option>
                  <option>Alunos cadastrados</option>
                  <option>Inscrições por curso</option>
                  <option>Frequência consolidada</option>
                  <option>Certificações emitidas</option>
                </>
              )}
            </select>
          </label>
          {profile === "Administrador" && (
            <label className="mt-4 block">
              <span className="field-label">Recorte temporal</span>
              <select
                value={periodMode}
                onChange={(event) => setPeriodMode(event.target.value)}
                className="standalone-input"
              >
                <option>Competência</option>
                <option>Intervalo personalizado</option>
              </select>
            </label>
          )}
          {periodMode === "Competência" && profile === "Administrador" ? (
            <label className="mt-4 block">
              <span className="field-label">Mês/Ano</span>
              <input required type="month" className="standalone-input" />
            </label>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label>
                <span className="field-label">De</span>
                <input required type="date" className="standalone-input" />
              </label>
              <label>
                <span className="field-label">Até</span>
                <input required type="date" className="standalone-input" />
              </label>
            </div>
          )}
          {profile === "Administrador" && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label>
                <span className="field-label">Perfil profissional e vínculo</span>
                <select
                  value={profession}
                  onChange={(event) => setProfession(event.target.value)}
                  className="standalone-input"
                >
                  <option>Todos</option>
                  {[
                    "Médico",
                    "Enfermeiro",
                    "Técnico",
                    "ACS",
                    "Odontólogo",
                    "ACE",
                    "Técnico de enfermagem",
                  ].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="field-label">Status</span>
                <select
                  value={reportStatus}
                  onChange={(event) => setReportStatus(event.target.value)}
                  className="standalone-input"
                >
                  <option>Todos</option>
                  <option>Homologado</option>
                  <option>Pendente</option>
                  <option>Indeferido</option>
                  <option>Concluído</option>
                  <option>Em andamento</option>
                </select>
              </label>
            </div>
          )}
          <button type="submit" className="primary-button mt-6">
            Gerar relatório <Icon name="arrow" className="size-5" />
          </button>
        </form>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-lg font-extrabold">Relatórios recentes</h2>
          <div className="mt-5 space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center gap-4 rounded-2xl border border-slate-100 p-4"
              >
                <span className="card-icon bg-orange-soft text-brand-orange">
                  <Icon name="document" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-extrabold">{report.name}</div>
                  <div className="mt-1 text-xs text-muted">
                    Gerado em {report.date} · {report.format}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedReport(report)}
                  className="rounded-xl bg-blue-soft px-4 py-2.5 text-xs font-bold text-brand-blue"
                >
                  Visualizar
                </button>
                <button
                  onClick={() =>
                    setReports((current) => current.filter((item) => item.id !== report.id))
                  }
                  className="rounded-xl bg-orange-soft px-4 py-2.5 text-xs font-bold text-brand-orange"
                >
                  Excluir
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div>
          <h2 className="text-lg font-extrabold">Prévia — {type}</h2>
          <p className="mt-1 text-xs text-muted">
            Informações encontradas para o tipo de relatório selecionado.
          </p>
        </div>
        <div className="mt-5">
          {profile === "Administrador" ? (
            <AdminReportPreview type={type} profession={profession} status={reportStatus} />
          ) : (
            <ReportData type={type} />
          )}
        </div>
        {profile === "Administrador" && (
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button
              onClick={() =>
                downloadExport(
                  type,
                  `servidor,perfil,status\nAna Beatriz,${profession},${reportStatus}`,
                  "csv",
                )
              }
              className="rounded-xl bg-teal-soft px-4 py-3 text-xs font-extrabold text-teal-dark"
            >
              Exportar CSV
            </button>
            <button
              onClick={() =>
                downloadExport(
                  type,
                  `PLANILHA ESPFOR\n${type}\nProfissão: ${profession}\nStatus: ${reportStatus}`,
                  "xlsx",
                )
              }
              className="rounded-xl bg-blue-soft px-4 py-3 text-xs font-extrabold text-brand-blue"
            >
              Exportar Excel (.xlsx)
            </button>
            <button
              onClick={() =>
                downloadExport(
                  type,
                  `PREFEITURA DE FORTALEZA / SMS / ESPFOR\n\n${type}\nEmitido em ${new Intl.DateTimeFormat("pt-BR").format(new Date())}\nAdministrador responsável\n\nProfissão: ${profession}\nStatus: ${reportStatus}`,
                  "pdf",
                )
              }
              className="rounded-xl bg-brand-orange px-4 py-3 text-xs font-extrabold text-white"
            >
              PDF Institucional
            </button>
          </div>
        )}
      </section>
      {selectedReport && (
        <ModalFrame label="Relatório" onClose={() => setSelectedReport(null)}>
          <section className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
                  Relatório gerado
                </div>
                <h2 className="mt-2 text-2xl font-extrabold">{selectedReport.name}</h2>
                <p className="mt-1 text-xs text-muted">Gerado em {selectedReport.date}</p>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="self-start rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
            <div className="mt-6">
              {profile === "Administrador" ? (
                <AdminReportPreview
                  type={selectedReport.name}
                  profession={profession}
                  status={reportStatus}
                />
              ) : (
                <ReportData type={selectedReport.name} />
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() =>
                  downloadDocument(
                    selectedReport.name,
                    `RELATÓRIO: ${selectedReport.name}\nGerado em ${selectedReport.date}\n\nDados consolidados do Sistema de Gestão Educacional ESPFOR.`,
                  )
                }
                className="rounded-xl bg-brand-orange px-5 py-3 text-xs font-extrabold text-white"
              >
                Baixar em PDF
              </button>
            </div>
          </section>
        </ModalFrame>
      )}
    </div>
  )
}
