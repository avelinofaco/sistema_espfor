import { validateProject } from "./validation"
import { useAcademicServices } from "@/app/providers/AcademicProvider"
import { useRepository } from "@/shared/lib/useRepository"
import { transactDemo } from "@/mocks/legacyData"
import { waitForMock } from "@/mocks/storage/scenario"
import type { Project } from "@/shared/types"
export function useProjects() {
  return useRepository(useAcademicServices().projects)
}
export async function saveProjectWithCourses(project: Project, ids: string[], create: boolean) {
  validateProject(project)
  await waitForMock(true)
  return transactDemo((draft) => {
    const existing = draft.projectData.findIndex((row) => row.id === project.id)
    if (create ? existing >= 0 : existing < 0) throw Error("Projeto inválido.")
    if (
      new Set(ids).size !== ids.length ||
      ids.some((id) => !draft.courseData.some((c) => c.id === id))
    )
      throw Error("Curso inválido.")
    for (const course of draft.courseData) {
      if (ids.includes(course.id)) {
        course.projectId = project.id
        course.project = project.name
        course.type = "Projeto"
      } else if (course.projectId === project.id) {
        course.projectId = null
        course.project = "Curso avulso"
        course.type = "Avulso"
      }
    }
    const saved = { ...project, courses: ids.length }
    if (create) draft.projectData.unshift(saved)
    else draft.projectData[existing] = saved
    for (const row of draft.projectData)
      row.courses = draft.courseData.filter((c) => c.projectId === row.id).length
    return saved
  })
}
