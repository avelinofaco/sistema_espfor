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

export function AdminReportPreview({
  type,
  profession,
  status,
}: {
  type: string
  profession: string
  status: string
}) {
  const headers =
    type === "Projetos"
      ? ["Projeto", "Período", "Responsável", "Status"]
      : type === "Cursos"
        ? ["Curso", "Carga horária", "Vagas", "Status"]
        : type === "Alunos"
          ? ["Aluno", "CPF", "Profissão", "Status"]
          : type === "Desempenho e Certificação em Cursos"
            ? ["Turma", "Inscritos", "Concluintes", "Média da turma"]
            : ["Responsável", "Ação", "Data/Hora", "Status", "Justificativa"]
  const rows =
    type === "Projetos"
      ? projectData.map((item) => [item.name, item.period, item.responsible, item.status])
      : type === "Cursos"
        ? courseData.map((item) => [item.title, item.hours, `${item.vacancies}`, item.status])
        : type === "Alunos"
          ? studentData.map(([name], index) => [
              name,
              `1234567890${index}`.slice(0, 11),
              ["Enfermeiro", "Médico", "ACS", "Odontólogo", "Técnico de enfermagem"][index],
              "Ativo",
            ])
          : type === "Desempenho e Certificação em Cursos"
            ? [
                ["Turma A", "42", "36", "8,4"],
                ["Turma B", "30", "24", "7,9"],
              ]
            : [
                [
                  "Renata Lima",
                  "Documento aprovado",
                  "12/11/2026 09:42",
                  "Homologado",
                  "Critérios atendidos",
                ],
                [
                  "Carla Souza",
                  "Certificado indeferido",
                  "13/11/2026 14:10",
                  "Indeferido",
                  "Frequência insuficiente",
                ],
              ]
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="badge badge-blue">Profissão: {profession}</span>
        <span className="badge badge-orange">Status: {status}</span>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[48rem]">
          {[headers, ...rows].map((row, index) => (
            <div
              key={index}
              className={`grid gap-4 px-4 py-3 text-xs ${
                index === 0
                  ? "rounded-t-xl bg-slate-50 font-extrabold uppercase"
                  : "border-b border-slate-100"
              }`}
              style={{
                gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))`,
              }}
            >
              {row.map((cell) => (
                <span key={cell}>{cell}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
