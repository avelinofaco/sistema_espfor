import { validDateRange } from "@/shared/lib/dates"
import { validateProject } from "@/features/projects/validation"
import { readDemo, transactDemo, type DemoCollections } from "../legacyData"
import { waitForMock } from "../storage/scenario"
import type { DataRepository } from "@/shared/types/repository"
type Row = { id: string | number }
type Collection = {
  [K in keyof DemoCollections]: DemoCollections[K] extends Row[] ? K : never
}[keyof DemoCollections]
type Item<K extends Collection> = DemoCollections[K] extends (infer T extends Row)[] ? T : never
function storeEnrollmentPeriod(
  draft: DemoCollections,
  course: DemoCollections["courseData"][number],
) {
  if (!course.enrollmentPeriod) return
  draft.mockEnrollmentPeriods[course.id] = course.enrollmentPeriod
  delete course.enrollmentPeriod
}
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
        !validDateRange(course.start, course.end) ||
        !course.schedule.trim()
      )
        throw Error("Revise o nome, a carga horária, as vagas e o período.")
      if (
        course.enrollmentPeriod &&
        !validDateRange(course.enrollmentPeriod.start, course.enrollmentPeriod.end)
      )
        throw Error("Informe um período válido para as inscrições.")
      if (course.type === "Projeto" && !draft.projectData.some((p) => p.id === course.projectId))
        throw Error("Selecione um projeto válido.")
    }
    if (key === "projectData") {
      const project = row as unknown as DemoCollections["projectData"][number]
      validateProject(project)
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
        if (key === "courseData") {
          storeEnrollmentPeriod(draft, draft.courseData[0])
          for (const project of draft.projectData)
            project.courses = draft.courseData.filter((c) => c.projectId === project.id).length
        }
        return rows[0]
      })
    },
    async update(id, row) {
      await wait(true)
      return transactDemo((draft) => {
        validate(draft, row)
        const rows = draft[key] as unknown as Item<K>[]
        const index = rows.findIndex((item) => item.id === id)
        if (index < 0 || row.id !== id) throw Error("Registro não encontrado")
        if (key === "courseData") {
          const previous = draft.courseData[index]
          const course = row as unknown as typeof previous
          if (course.title !== previous.title) {
            for (const linked of [...draft.classData, ...draft.mockEnrollmentRequests]) {
              if (
                linked.courseId ? linked.courseId === course.id : linked.course === previous.title
              ) {
                linked.courseId = course.id
                linked.course = course.title
              }
            }
            const period =
              draft.mockEnrollmentPeriods[course.id] ?? draft.mockEnrollmentPeriods[previous.title]
            if (period) draft.mockEnrollmentPeriods[course.id] = period
          }
        }
        rows[index] = structuredClone(row)
        if (key === "courseData") storeEnrollmentPeriod(draft, draft.courseData[index])
        if (key === "courseData" || key === "projectData") {
          for (const course of draft.courseData) {
            const project = draft.projectData.find((p) => p.id === course.projectId)
            if (project) course.project = project.name
          }
          for (const project of draft.projectData)
            project.courses = draft.courseData.filter((c) => c.projectId === project.id).length
        }
        return rows[index]
      })
    },
  }
}
