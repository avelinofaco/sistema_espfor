import type { Project } from "@/shared/types"
import { validDateRange } from "@/shared/lib/dates"

export function validateProject(project: Project) {
  if (!project.name.trim() || !project.responsible.trim() || !project.description.trim())
    throw Error("Informe o nome, o responsável e a descrição do projeto.")
  if (!validDateRange(project.start, project.end))
    throw Error("Informe um período válido para o projeto.")
}
