import { readDemo, transactDemo, type DemoCollections } from "../legacyData"
import { waitForMock } from "../storage/scenario"
import type { DataRepository } from "@/shared/types/repository"
type Row = { id: string | number }
type Collection = {
  [K in keyof DemoCollections]: DemoCollections[K] extends Row[] ? K : never
}[keyof DemoCollections]
type Item<K extends Collection> = DemoCollections[K] extends (infer T extends Row)[] ? T : never
export function collectionRepository<K extends Collection>(key: K): DataRepository<Item<K>> {
  const wait = waitForMock
  function validate(draft: DemoCollections, row: Item<K>) {
    if (key === "courseData") {
      const course = row as unknown as DemoCollections["courseData"][number]
      if (
        !course.title.trim() ||
        !Number.isFinite(course.hours) ||
        course.hours <= 0 ||
        !Number.isInteger(course.vacancies) ||
        course.vacancies < 1 ||
        course.start > course.end
      )
        throw Error("Revise o nome, a carga horária, as vagas e o período.")
      if (course.type === "Projeto" && !draft.projectData.some((p) => p.id === course.projectId))
        throw Error("Selecione um projeto válido.")
    }
    if (key === "projectData") {
      const project = row as unknown as DemoCollections["projectData"][number]
      if (!project.name.trim() || project.start > project.end)
        throw Error("Revise o nome e o período do projeto.")
    }
  }
  return {
    async list() {
      return (await wait()) === "empty" ? [] : (readDemo()[key] as unknown as Item<K>[])
    },
    async get(id) {
      if ((await wait()) === "empty") return null
      return (readDemo()[key] as unknown as Item<K>[]).find((row) => row.id === id) ?? null
    },
    async create(row) {
      await wait(true)
      return transactDemo((draft) => {
        validate(draft, row)
        const rows = draft[key] as unknown as Item<K>[]
        if (rows.some((item) => item.id === row.id)) throw Error("ID duplicado")
        rows.unshift(structuredClone(row))
        if (key === "courseData")
          for (const project of draft.projectData)
            project.courses = draft.courseData.filter((c) => c.projectId === project.id).length
        return row
      })
    },
    async update(id, row) {
      await wait(true)
      return transactDemo((draft) => {
        validate(draft, row)
        const rows = draft[key] as unknown as Item<K>[]
        const index = rows.findIndex((item) => item.id === id)
        if (index < 0 || row.id !== id) throw Error("Registro não encontrado")
        rows[index] = structuredClone(row)
        if (key === "courseData" || key === "projectData") {
          for (const course of draft.courseData) {
            const project = draft.projectData.find((p) => p.id === course.projectId)
            if (project) course.project = project.name
          }
          for (const project of draft.projectData)
            project.courses = draft.courseData.filter((c) => c.projectId === project.id).length
        }
        return row
      })
    },
  }
}
