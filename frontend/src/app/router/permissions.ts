import type { DashboardView, Profile } from "../../shared/types"
export const roleSlug: Record<Profile, string> = {
  Aluno: "aluno",
  Coordenador: "coordenador",
  Professor: "professor",
  Secretária: "secretaria",
  Facilitador: "palestrante",
  Administrador: "administrador",
}
export const allowedViews: Record<Profile, readonly DashboardView[]> = {
  Coordenador: [
    "overview",
    "projects",
    "courses",
    "classes",
    "students",
    "documents",
    "reports",
    "settings",
  ],
  Secretária: [
    "overview",
    "projects",
    "courses",
    "classes",
    "students",
    "attendance",
    "documents",
    "documentArchive",
    "lectures",
    "reports",
    "settings",
  ],
  Professor: ["overview", "classes", "attendance", "materials", "settings"],
  Aluno: ["overview", "courses", "attendance", "materials", "documents", "lectures", "settings"],
  Administrador: [
    "overview",
    "students",
    "system",
    "auxiliaryTables",
    "auditLogs",
    "reports",
    "settings",
  ],
  Facilitador: ["overview", "lectures", "materials", "documents", "settings"],
}
export function canView(profile: Profile, view: string): view is DashboardView {
  return allowedViews[profile].some((item) => item === view)
}
export function canManage(profile: Profile, view: DashboardView): boolean {
  if (!canView(profile, view)) return false
  if (view === "projects" || view === "classes") return profile === "Coordenador"
  if (view === "courses") return profile === "Coordenador"
  if (view === "materials") return profile === "Professor" || profile === "Facilitador"
  return false // outras ações têm regras próprias; migrar por feature
}
export function dashboardPath(profile: Profile, view: DashboardView = "overview") {
  return `/app/${roleSlug[profile]}/${view}`
}
export const viewLabels: Record<DashboardView, string> = {
  overview: "Visão geral",
  projects: "Projetos",
  courses: "Cursos",
  classes: "Turmas",
  students: "Usuários",
  attendance: "Frequências e notas",
  documents: "Documentos",
  documentArchive: "Arquivo de documentos",
  materials: "Materiais",
  lectures: "Palestras",
  auditLogs: "Auditoria",
  reports: "Relatórios",
  auxiliaryTables: "Tabelas auxiliares",
  system: "Configuração geral",
  settings: "Meu perfil",
}

export const actionRoles = {
  "project.write": ["Coordenador"],
  "course.write": ["Coordenador"],
  "class.write": ["Coordenador"],
  "enrollment.request": ["Aluno"],
  "enrollment.review": ["Secretária"],
  "registration.review": ["Coordenador", "Secretária"],
  "document.validate": ["Coordenador", "Secretária"],
  "document.request": ["Aluno"],
  "document.issue": ["Secretária"],
  "document.template": ["Secretária"],
  "attendance.write": ["Professor"],
  "grade.write": ["Professor"],
  "material.write": ["Professor", "Facilitador"],
  "lecture.write": ["Secretária"],
  "lecture.enroll": ["Aluno"],
  "lecture.attend": ["Aluno"],
  "lecture.certificate": ["Secretária"],
  "reminder.write": ["Secretária"],
  "user.manage": ["Administrador"],
  "system.write": ["Administrador"],
  "audit.read": ["Administrador"],
  "profile.write": [
    "Aluno",
    "Coordenador",
    "Professor",
    "Secretária",
    "Facilitador",
    "Administrador",
  ],
} as const satisfies Record<string, readonly Profile[]>
export type Action = keyof typeof actionRoles
export function can(action: Action, profile: Profile) {
  return (actionRoles[action] as readonly Profile[]).includes(profile)
}
export function requireAction(action: Action, profile: Profile) {
  if (!can(action, profile)) throw new Error("Ação não autorizada.")
}
