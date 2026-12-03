import { collectionRepository } from "@/mocks/repositories/collections"
import { readDemo, transactDemo } from "@/mocks/legacyData"
import { nextDemoId } from "@/mocks/commands"
import { mockCpfForUser } from "@/features/overview/legacyHelpers"
import type { AcademicDocumentRequest, Course, SessionUser } from "@/shared/types"

export const mockUploadedDocumentsRepository = collectionRepository("mockUploadedDocuments")
export const mockDocumentRequestsRepository = collectionRepository("mockDocumentRequests")
export const mockDocumentArchiveRepository = collectionRepository("mockDocumentArchive")

export type AcademicDocumentType = "Declaração" | "Certificado"

function belongsToStudent(student: string, userId: string | undefined, user: SessionUser) {
  return userId ? userId === user.userId : student === user.name
}

function findCourse(courses: Course[], courseId: string | undefined, title: string) {
  return courses.find((course) => (courseId ? course.id === courseId : course.title === title))
}

export function getStudentDocumentCourses(user: SessionUser) {
  const data = readDemo()
  const approvedCourses = data.mockEnrollmentRequests
    .filter(
      (request) =>
        request.status === "Aprovada" && belongsToStudent(request.student, request.userId, user),
    )
    .map((request) => findCourse(data.courseData, request.courseId, request.course))
    .filter((course): course is Course => course !== undefined)
  return [...new Map(approvedCourses.map((course) => [course.id, course])).values()]
}

export function createAcademicDocumentRequest(
  user: SessionUser,
  type: AcademicDocumentType,
  courseId: string,
  observation: string,
) {
  if (type !== "Declaração" && type !== "Certificado")
    throw new Error("Selecione um tipo de documento válido.")
  if (!courseId) throw new Error("Selecione um curso vinculado.")
  const id = nextDemoId()

  return transactDemo((draft) => {
    const enrollment = draft.mockEnrollmentRequests.find(
      (request) =>
        request.status === "Aprovada" &&
        belongsToStudent(request.student, request.userId, user) &&
        findCourse(draft.courseData, request.courseId, request.course)?.id === courseId,
    )
    if (!enrollment) throw new Error("O curso selecionado não está vinculado ao seu perfil.")
    if (draft.mockDocumentRequests.some((request) => request.id === id))
      throw new Error("Não foi possível gerar um identificador. Tente novamente.")

    const lastProtocol = draft.mockDocumentRequests.reduce((highest, request) => {
      const number = Number(request.protocol?.replace(/^#/, ""))
      return Number.isInteger(number) ? Math.max(highest, number) : highest
    }, 1021)
    const request: AcademicDocumentRequest = {
      id,
      userId: user.userId,
      courseId,
      student: user.name,
      cpf: mockCpfForUser(user),
      enrollment: draft.studentData.find(([name]) => name === user.name)?.[1] ?? "Não informada",
      course: enrollment.course,
      type,
      attendance: 0,
      grade: 0,
      situation: "Em andamento",
      status: "Pendente",
      issuance: "1ª Via",
      protocol: `#${lastProtocol + 1}`,
      requestedAt: new Date().toISOString(),
      observation: observation.trim(),
    }
    draft.mockDocumentRequests.unshift(request)
    return request
  })
}
