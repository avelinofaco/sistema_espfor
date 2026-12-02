import { beforeEach, afterEach, describe, expect, it, vi } from "vitest"
import type { Course, SessionUser } from "../src/shared/types"
const data = new Map<string, string>()
const storage = {
  getItem: (key: string) => data.get(key) ?? null,
  setItem: (key: string, value: string) => {
    data.set(key, value)
  },
  removeItem: (key: string) => {
    data.delete(key)
  },
}
const student: SessionUser = { name: "Aluno Teste", profile: "Aluno", userId: "student-1" }
const course: Course = {
  id: "course-test",
  title: "Curso teste",
  description: "Curso fictício",
  projectId: null,
  project: "Curso avulso",
  hours: 20,
  classes: 0,
  students: 0,
  vacancies: 1,
  type: "Avulso",
  status: "Ativo",
  schedule: "Segunda",
  start: "2020-01-01",
  end: "2099-12-31",
}
beforeEach(() => {
  data.clear()
  vi.resetModules()
  vi.stubGlobal("localStorage", storage)
})
afterEach(() => vi.unstubAllGlobals())
describe("domínio acadêmico", () => {
  it("persiste curso e aprova inscrição de outro perfil após reiniciar módulos", async () => {
    const { collectionRepository } = await import("../src/mocks/repositories/collections")
    const { transactDemo } = await import("../src/mocks/legacyData")
    await collectionRepository("courseData").create(course)
    transactDemo((d) => {
      d.mockEnrollmentPeriods[course.id] = { start: "2020-01-01", end: "2099-12-31" }
    })
    vi.resetModules()
    const { requestEnrollment, reviewEnrollment } =
      await import("../src/features/enrollment/services")
    const { readDemo } = await import("../src/mocks/legacyData")
    expect(readDemo().courseData.some((c) => c.id === course.id)).toBe(true)
    const request = await requestEnrollment(student, course.id)
    await expect(requestEnrollment(student, course.id)).rejects.toThrow("já possui")
    const second = await requestEnrollment({ ...student, userId: "student-2" }, course.id)
    expect(request.id).not.toBe(second.id)
    await reviewEnrollment("Secretária", request.id, "Aprovada")
    await expect(reviewEnrollment("Secretária", second.id, "Aprovada")).rejects.toThrow("Limite")
    expect(readDemo().mockEnrollmentRequests.find((r) => r.id === second.id)?.status).toBe(
      "Pendente",
    )
    expect(readDemo().mockUserNotifications.some((n) => n.userId === student.userId)).toBe(true)
  })
  it("bloqueia inscrição em curso inativo, fora do período ou sem vagas", async () => {
    const { collectionRepository } = await import("../src/mocks/repositories/collections")
    const { transactDemo } = await import("../src/mocks/legacyData")
    const { requestEnrollment } = await import("../src/features/enrollment/services")
    const inactiveCourse = { ...course, id: "inactive-course", status: "Concluído" as const }
    const fullCourse = { ...course, id: "full-course" }
    const closedCourse = { ...course, id: "closed-course" }
    await collectionRepository("courseData").create(inactiveCourse)
    await collectionRepository("courseData").create(fullCourse)
    await collectionRepository("courseData").create(closedCourse)
    transactDemo((draft) => {
      draft.mockEnrollmentPeriods[inactiveCourse.id] = { start: "2020-01-01", end: "2099-12-31" }
      draft.mockEnrollmentPeriods[fullCourse.id] = { start: "2020-01-01", end: "2099-12-31" }
      draft.mockEnrollmentPeriods[closedCourse.id] = { start: "2020-01-01", end: "2020-01-02" }
      draft.mockEnrollmentRequests.push({
        id: 7001,
        courseId: fullCourse.id,
        course: fullCourse.title,
        student: "Outro aluno",
        requested: "Hoje",
        status: "Aprovada",
      })
    })
    await expect(requestEnrollment(student, inactiveCourse.id)).rejects.toThrow("não está ativo")
    await expect(requestEnrollment(student, fullCourse.id)).rejects.toThrow("vagas")
    await expect(requestEnrollment(student, closedCourse.id)).rejects.toThrow("encerradas")
  })
  it("falha simulada e papel indevido não gravam", async () => {
    const { collectionRepository } = await import("../src/mocks/repositories/collections")
    const { readDemo } = await import("../src/mocks/legacyData")
    const { reviewEnrollment } = await import("../src/features/enrollment/services")
    const before = readDemo()
    storage.setItem("espfor.demo.v1.mode", "error")
    await expect(collectionRepository("courseData").create(course)).rejects.toThrow()
    storage.removeItem("espfor.demo.v1.mode")
    await expect(reviewEnrollment("Aluno", 1, "Aprovada")).rejects.toThrow()
    expect(readDemo()).toEqual(before)
  })
})
