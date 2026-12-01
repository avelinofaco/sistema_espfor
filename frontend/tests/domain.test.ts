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
  it("rejeita períodos inválidos antes de salvar vínculos ou cursos", async () => {
    const { readDemo } = await import("../src/mocks/legacyData")
    const { saveProjectWithCourses } = await import("../src/features/projects/services")
    const { collectionRepository } = await import("../src/mocks/repositories/collections")
    const before = readDemo()
    await expect(
      saveProjectWithCourses(
        { ...before.projectData[0], id: "invalido", start: "2026-02-30" },
        [before.courseData[0].id],
        true,
      ),
    ).rejects.toThrow("período")
    await expect(
      collectionRepository("courseData").create({
        ...course,
        enrollmentPeriod: { start: "2026-12-02", end: "2026-12-01" },
      }),
    ).rejects.toThrow("inscrições")
    expect(readDemo()).toEqual(before)
  })

  it("aloca somente aprovados disponíveis e preserva a turma quando a seleção falha", async () => {
    const { assignClassStudents, availableEnrollments } =
      await import("../src/features/classes/services")
    const { readDemo } = await import("../src/mocks/legacyData")
    const group = { ...readDemo().classData[2], id: 99, capacity: 1, students: 0 }
    const candidate = availableEnrollments(group.courseId!)[0]
    expect(candidate.student).toBe("Ana Beatriz Lima")
    expect(() => assignClassStudents("Secretária", group, [])).toThrow()
    expect(() => assignClassStudents("Coordenador", group, [1])).toThrow()
    expect(() => assignClassStudents("Coordenador", group, [candidate.id, candidate.id])).toThrow()
    expect(readDemo().classData.some((row) => row.id === group.id)).toBe(false)
    assignClassStudents("Coordenador", group, [candidate.id])
    expect(() => assignClassStudents("Coordenador", group.id, [candidate.id])).toThrow()
    expect(availableEnrollments(group.courseId!)).toEqual([])
    vi.resetModules()
    const { readDemo: reload } = await import("../src/mocks/legacyData")
    expect(reload().mockClassRosters[group.id][0][0]).toBe(candidate.student)
  })

  it("exporta as mesmas linhas da prévia, inclusive nas datas de limite", async () => {
    const { operationalReport, reportCsv } = await import("../src/features/reports/operational")
    const { readDemo } = await import("../src/mocks/legacyData")
    const data = readDemo()
    data.courseData = [{ ...course, title: 'Oficina; "Saúde"' }]
    const report = operationalReport(data, "Cursos", course.end, course.end)
    expect(report.rows.map((r) => r.id)).toEqual([course.id])
    expect(reportCsv(report)).toContain('"Oficina; ""Saúde"""')
    expect(operationalReport(data, "Cursos", "2100-01-01").rows).toEqual([])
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
