import { collectionRepository } from "@/mocks/repositories/collections"
import { transactDemo } from "@/mocks/legacyData"
import { nextDemoId } from "@/mocks/commands"
import { waitForMock } from "@/mocks/storage/scenario"
import { requireAction } from "@/app/router/permissions"
import type { EnrollmentRequest, EnrollmentStatus, SessionUser, Profile } from "@/shared/types"
export const mockEnrollmentRequestsRepository = collectionRepository("mockEnrollmentRequests")
export async function requestEnrollment(
  user: SessionUser,
  courseId: string,
): Promise<EnrollmentRequest> {
  requireAction("enrollment.request", user.profile)
  await waitForMock(true)
  return transactDemo((draft) => {
    const course = draft.courseData.find((row) => row.id === courseId)
    if (!course) throw Error("Curso não encontrado.")
    const period =
      draft.mockEnrollmentPeriods[courseId] ?? draft.mockEnrollmentPeriods[course.title]
    const today = new Date().toISOString().slice(0, 10)
    if (!period || period.start > today || period.end < today) throw Error("Inscrições encerradas.")
    const matches = (row: EnrollmentRequest) =>
      row.courseId ? row.courseId === courseId : row.course === course.title
    if (
      draft.mockEnrollmentRequests.some(
        (row) =>
          matches(row) && (row.userId ? row.userId === user.userId : row.student === user.name),
      )
    )
      throw Error("Você já possui uma solicitação para este curso.")
    if (
      draft.mockEnrollmentRequests.filter((row) => matches(row) && row.status === "Aprovada")
        .length >= course.vacancies
    )
      throw Error("Não há vagas disponíveis.")
    const row: EnrollmentRequest = {
      id: nextDemoId(),
      student: user.name,
      userId: user.userId,
      courseId,
      course: course.title,
      status: "Pendente",
      requested: new Date().toISOString(),
    }
    draft.mockEnrollmentRequests.unshift(row)
    return row
  })
}
export async function reviewEnrollment(
  profile: Profile,
  id: number,
  status: EnrollmentStatus,
  reason = "",
): Promise<EnrollmentRequest> {
  requireAction("enrollment.review", profile)
  await waitForMock(true)
  return transactDemo((draft) => {
    const request = draft.mockEnrollmentRequests.find((row) => row.id === id)
    if (!request || request.status !== "Pendente") throw Error("Solicitação não está pendente.")
    if (status === "Pendente") throw Error("Informe uma decisão válida.")
    const course = draft.courseData.find((row) =>
      request.courseId ? row.id === request.courseId : row.title === request.course,
    )
    if (!course) throw Error("Curso não encontrado.")
    if (
      status === "Aprovada" &&
      draft.mockEnrollmentRequests.filter(
        (row) =>
          (row.courseId ? row.courseId === course.id : row.course === course.title) &&
          row.status === "Aprovada",
      ).length >= course.vacancies
    )
      throw Error("Limite de vagas atingido.")
    if (status === "Recusada" && !reason.trim()) throw Error("Informe o motivo da recusa.")
    request.status = status
    request.courseId = course.id
    request.refusalReason = status === "Recusada" ? reason.trim() : undefined
    const message =
      status === "Aprovada"
        ? `Sua inscrição em ${course.title} foi aprovada pela Secretaria.`
        : `Sua inscrição em ${course.title} foi recusada. Motivo: ${request.refusalReason}`
    draft.mockUserNotifications.unshift({
      id: nextDemoId(),
      requestId: id,
      user: request.student,
      userId: request.userId,
      title: status === "Aprovada" ? "Inscrição aprovada" : "Inscrição recusada",
      message,
    })
    const registration = draft.mockRegistrationRequests.find((row) =>
      request.userId ? `registration-${row.id}` === request.userId : row.name === request.student,
    )
    if (registration)
      draft.mockEmailNotifications.unshift({
        email: registration.email,
        subject: "Decisão de inscrição ESPFOR",
        message,
      })
    return request
  })
}
