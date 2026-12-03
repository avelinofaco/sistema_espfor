import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Course, EnrollmentRequest, SessionUser } from "../src/shared/types"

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
const student: SessionUser = {
  name: "Aluno Teste",
  profile: "Aluno",
  userId: "student-documents-test",
}
const course: Course = {
  id: "course-documents-test",
  title: "Curso vinculado",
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

async function seedEnrollments() {
  const { transactDemo } = await import("../src/mocks/legacyData")
  const enrollments: EnrollmentRequest[] = [
    {
      id: 501,
      student: student.name,
      userId: student.userId,
      course: course.title,
      courseId: course.id,
      requested: "2026-01-01",
      status: "Aprovada",
    },
    {
      id: 502,
      student: student.name,
      userId: student.userId,
      course: "Curso pendente",
      courseId: "course-pending",
      requested: "2026-01-01",
      status: "Pendente",
    },
    {
      id: 503,
      student: "Outro aluno",
      userId: "other-student",
      course: course.title,
      courseId: course.id,
      requested: "2026-01-01",
      status: "Aprovada",
    },
  ]
  transactDemo((draft) => {
    draft.courseData.push(course)
    draft.mockEnrollmentRequests.push(...enrollments)
  })
}

describe("solicitações de documentos acadêmicos", () => {
  it("lista somente os cursos com matrícula aprovada do aluno", async () => {
    await seedEnrollments()
    const { getStudentDocumentCourses } = await import("../src/features/documents/services")

    expect(getStudentDocumentCourses(student).map((item) => item.id)).toEqual([course.id])
  })

  it("valida o vínculo, gera protocolo e persiste o pedido", async () => {
    await seedEnrollments()
    const { createAcademicDocumentRequest } = await import("../src/features/documents/services")

    expect(() =>
      createAcademicDocumentRequest(student, "Declaração", "course-pending", ""),
    ).toThrow("não está vinculado")
    const created = createAcademicDocumentRequest(
      student,
      "Certificado",
      course.id,
      "Preciso do documento para inscrição.",
    )
    expect(created).toMatchObject({
      userId: student.userId,
      courseId: course.id,
      protocol: "#1022",
      status: "Pendente",
      observation: "Preciso do documento para inscrição.",
    })
    expect(Number.isNaN(Date.parse(created.requestedAt ?? ""))).toBe(false)

    vi.resetModules()
    const { readDemo: readAfterReload } = await import("../src/mocks/legacyData")
    expect(readAfterReload().mockDocumentRequests[0]).toEqual(created)
    expect(readAfterReload().mockDocumentRequests).toHaveLength(1)
  })
})
