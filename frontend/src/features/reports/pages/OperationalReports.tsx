import { useState } from "react"
import { readDemo } from "@/mocks/legacyData"
import { PageHeading } from "@/shared/ui/PageHeading"
import { DataTable } from "@/shared/ui/DataTable"
import { downloadExport } from "@/features/overview/legacyHelpers"
import { operationalReport, reportCsv, reportTypes, type ReportType } from "../operational"
import type { Profile } from "@/shared/types"

export function OperationalReports({
  profile,
  onShowPrevious,
}: {
  profile: Profile
  onShowPrevious: () => void
}) {
  const [type, setType] = useState<ReportType>("Cursos")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const invalid = Boolean(from && to && from > to)
  const report = operationalReport(readDemo(), type, from, to)
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        action={
          <button className="secondary-button" onClick={onShowPrevious}>
            Outras consultas
          </button>
        }
        eyebrow={profile}
        title="Relatórios acadêmicos"
        description="Consulte e exporte os registros do período selecionado."
      />
      <section className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="grid gap-4 sm:grid-cols-3">
          <label>
            <span className="field-label">Tipo de relatório</span>
            <select
              className="standalone-input"
              value={type}
              onChange={(e) => setType(e.target.value as ReportType)}
            >
              {reportTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="field-label">Data inicial</span>
            <input
              type="date"
              className="standalone-input"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            <span className="field-label">Data final</span>
            <input
              type="date"
              className="standalone-input"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
        </div>
        <p className="mt-4 text-sm text-muted">
          {type === "Alunos"
            ? "Com período definido, a lista inclui os alunos de turmas em atividade no intervalo."
            : type === "Inscrições"
              ? "O período considera a data da solicitação. Registros antigos sem data completa aparecem na consulta sem filtro."
              : "O período inclui registros com atividades no intervalo selecionado."}
        </p>
        {invalid && (
          <p role="alert" className="mt-3 text-red-800">
            A data final deve ser igual ou posterior à inicial.
          </p>
        )}
      </section>
      {!invalid && (
        <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold">{type}</h2>
              <p role="status" className="text-sm text-muted">
                {report.rows.length} registros
              </p>
            </div>
            <button
              disabled={!report.rows.length}
              className="secondary-button"
              onClick={() => downloadExport(type, reportCsv(report), "csv")}
            >
              Exportar CSV
            </button>
          </div>
          {report.rows.length ? (
            <DataTable
              caption={type}
              rows={report.rows}
              rowKey={(row) => row.id}
              columns={report.headers.map((label, index) => ({
                key: label,
                label,
                render: (row: (typeof report.rows)[number]) => row.cells[index],
              }))}
            />
          ) : (
            <p>Nenhum registro encontrado para este período.</p>
          )}
        </section>
      )}
    </div>
  )
}
