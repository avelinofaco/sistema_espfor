import type { ProjectStatus } from "../types"

export function projectStatus(start: string, end: string): ProjectStatus {
  const today = new Date().toISOString().slice(0, 10)
  if (today < start) return "Planejado"
  if (today > end) return "Concluído"
  return "Em andamento"
}
