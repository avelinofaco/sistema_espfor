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
  it("valida o projeto antes de alterar seus cursos e persiste a edição", async () => {
    const { readDemo } = await import("../src/mocks/legacyData")
    const { saveProjectWithCourses } = await import("../src/features/projects/services")
    const { collectionRepository } = await import("../src/mocks/repositories/collections")
    const before = readDemo()
    const project = { ...before.projectData[0], id: "projeto-teste" }
    const ids = [before.courseData[0].id]
    await expect(
      saveProjectWithCourses({ ...project, end: "2024-02-30" }, ids, true),
    ).rejects.toThrow("período")
    expect(readDemo()).toEqual(before)
    const saved = await saveProjectWithCourses(project, ids, true)
    const repo = collectionRepository("projectData")
    await expect(repo.update(saved.id, { ...saved, responsible: " " })).rejects.toThrow(
      "responsável",
    )
    await repo.update(saved.id, { ...saved, name: "Projeto revisado" })
    vi.resetModules()
    const { readDemo: reload } = await import("../src/mocks/legacyData")
    expect(reload().courseData.find((row) => row.id === ids[0])).toMatchObject({
      projectId: saved.id,
      project: "Projeto revisado",
    })
    expect(reload().projectData.find((row) => row.id === saved.id)?.courses).toBe(1)
  })
  it("persiste curso e aprova inscrição de outro perfil após reiniciar módulos", async () => {
    const { collectionRepository } = await import("../src/mocks/repositories/collections")
    await collectionRepository("courseData").create({
      ...course,
      enrollmentPeriod: { start: "2020-01-01", end: "2099-12-31" },
    })
    vi.resetModules()
    const { requestEnrollment, reviewEnrollment } =
      await import("../src/features/enrollment/services")
    const { readDemo } = await import("../src/mocks/legacyData")
    expect(readDemo().courseData.some((c) => c.id === course.id)).toBe(true)
    const request = await requestEnrollment(student, course.id)
    const second = await requestEnrollment({ ...student, userId: "student-2" }, course.id)
    expect(request.id).not.toBe(second.id)
    await reviewEnrollment("Secretária", request.id, "Aprovada")
    await expect(reviewEnrollment("Secretária", second.id, "Aprovada")).rejects.toThrow("Limite")
    expect(readDemo().mockEnrollmentRequests.find((r) => r.id === second.id)?.status).toBe(
      "Pendente",
    )
    expect(readDemo().mockUserNotifications.some((n) => n.userId === student.userId)).toBe(true)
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
  it("valida vagas e períodos e mantém o vínculo ao editar um curso", async () => {
    const { collectionRepository } = await import("../src/mocks/repositories/collections")
    const { readDemo } = await import("../src/mocks/legacyData")
    const repo = collectionRepository("courseData")
    const project = readDemo().projectData[0]
    const linked: Course = {
      ...course,
      type: "Projeto",
      projectId: project.id,
      project: project.name,
    }
    await expect(repo.create({ ...linked, vacancies: 0 })).rejects.toThrow("vagas")
    await expect(repo.create({ ...linked, end: "2019-12-31" })).rejects.toThrow("período")
    await expect(
      repo.create({ ...linked, enrollmentPeriod: { start: "2026-12-02", end: "2026-12-01" } }),
    ).rejects.toThrow("inscrições")
    expect(await repo.get(linked.id)).toBeNull()
    await repo.create(linked)
    const period = { start: "2026-12-01", end: "2026-12-10" }
    await repo.update(linked.id, { ...linked, title: "Curso revisado", enrollmentPeriod: period })
    expect(await repo.get(linked.id)).toMatchObject({
      title: "Curso revisado",
      projectId: project.id,
    })
    expect(readDemo().mockEnrollmentPeriods[linked.id]).toEqual(period)
  })
})
