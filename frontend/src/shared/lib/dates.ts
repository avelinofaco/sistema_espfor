import type { ProjectStatus } from "../types"

export function validDateRange(start: string, end: string) {
  function isDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
    const date = new Date(value)
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  }
  return isDate(start) && isDate(end) && start <= end
}

export function projectStatus(start: string, end: string): ProjectStatus {
  const today = new Date().toISOString().slice(0, 10)
  if (today < start) return "Planejado"
  if (today > end) return "Concluído"
  return "Em andamento"
}
