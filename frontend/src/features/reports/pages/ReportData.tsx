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

export function ReportData({ type }: { type: string }) {
  const rows: Record<string, string[][]> = {
    "Projetos e cursos": projectData.map((project) => [
      project.name,
      project.status,
      project.period,
      `${project.courses} cursos`,
    ]),
    "Alunos cadastrados": mockRegistrationRequests
      .filter((item) => item.profile === "Aluno")
      .map((item) => [item.name, item.email, item.cpf, item.profession]),
    "Inscrições por curso": mockEnrollmentRequests.map((item) => [
      item.student,
      item.course,
      item.requested,
      item.status,
    ]),
    "Frequência consolidada": studentData.map(([name, enrollment], index) => [
      name,
      enrollment,
      classData[index % classData.length].name,
      index === 3 ? "72%" : `${88 + index}%`,
    ]),
    "Certificações emitidas": [
      ["Marina Alves", "Vigilância em Saúde", "92%", "Emitido"],
      ["João Pedro Lima", "Gestão em Saúde", "78%", "Aprovado"],
    ],
  }
  const headers: Record<string, string[]> = {
    "Projetos e cursos": ["Projeto", "Situação", "Período", "Cursos"],
    "Alunos cadastrados": ["Nome do aluno", "E-mail", "CPF", "Profissão"],
    "Inscrições por curso": ["Aluno", "Curso", "Solicitação", "Situação"],
    "Frequência consolidada": ["Aluno", "Matrícula", "Turma", "Frequência"],
    "Certificações emitidas": ["Aluno", "Curso", "Frequência", "Situação"],
  }
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[42rem]">
        <div className="grid grid-cols-4 gap-4 border-b-2 border-ink/10 px-3 pb-3 text-xs font-extrabold uppercase tracking-wider text-ink">
          {(headers[type] ?? headers["Projetos e cursos"]).map((header) => (
            <span key={header}>{header}</span>
          ))}
        </div>
        {(rows[type] ?? rows["Projetos e cursos"]).map((row, index) => (
          <div
            key={`${row[0]}-${index}`}
            className="grid grid-cols-4 items-center gap-4 border-b border-slate-100 px-3 py-4 text-xs"
          >
            {row.map((cell, cellIndex) => (
              <span
                key={`${cell}-${cellIndex}`}
                className={cellIndex === 0 ? "font-extrabold" : "text-muted"}
              >
                {cell}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
