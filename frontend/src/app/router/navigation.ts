import type { NavigationItem } from "@/shared/types"
export const navigation: NavigationItem[] = [
  { id: "overview", label: "Visão geral", icon: "grid" },
  { id: "projects", label: "Projetos", icon: "folder" },
  { id: "courses", label: "Cursos", icon: "book" },
  { id: "classes", label: "Turmas", icon: "users" },
  { id: "students", label: "Alunos", icon: "students" },
  { id: "attendance", label: "Frequência", icon: "calendar" },
  { id: "documents", label: "Documentação", icon: "document" },
  { id: "documentArchive", label: "Arquivo de documentos", icon: "folder" },
  { id: "materials", label: "Materiais", icon: "folder" },
  { id: "lectures", label: "Palestras", icon: "calendar" },
  { id: "auditLogs", label: "Logs de Auditoria", icon: "lock" },
  { id: "reports", label: "Relatórios", icon: "grid" },
  { id: "auxiliaryTables", label: "Tabelas auxiliares", icon: "folder" },
  { id: "system", label: "Configuração geral", icon: "building" },
  { id: "settings", label: "Meu perfil", icon: "user" },
]
