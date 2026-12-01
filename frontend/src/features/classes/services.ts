import { requireAction } from "@/app/router/permissions"
import { readDemo, transactDemo, type DemoCollections } from "@/mocks/legacyData"
import { validDateRange } from "@/shared/lib/dates"
import type { CourseClass, EnrollmentRequest, Profile, StudentRecord } from "@/shared/types"
import { collectionRepository } from "@/mocks/repositories/collections"
export const classDataRepository = collectionRepository("classData")

function rosterEntry(data: DemoCollections, request: EnrollmentRequest): StudentRecord {
  const account = data.mockRegistrationRequests.find((row) =>
    request.userId
      ? request.userId === `registration-${row.id}`
      : row.name === request.student && row.profile === "Aluno",
  )
  const email = account?.email ?? request.userId
  const student = data.studentData.find(([name, , address]) =>
    email ? address === email : name === request.student,
  )
  return (
    student ?? [
      request.student,
      `ESP.${request.userId ?? request.id}`,
      email ?? `demo-${request.id}@espfor.demo`,
    ]
  )
}

export function availableEnrollments(courseId: string, data = readDemo()) {
  const course = data.courseData.find((row) => row.id === courseId)
  if (!course) return []
  const matches = (row: { courseId?: string; course: string }) =>
    row.courseId ? row.courseId === courseId : row.course === course.title
  const assigned = data.classData
    .filter(matches)
    .flatMap((row) => data.mockClassRosters[row.id] ?? [])
  const seen = new Set<string>()
  return data.mockEnrollmentRequests.filter((request) => {
    if (!matches(request) || request.status !== "Aprovada") return false
    const [name, enrollment, email] = rosterEntry(data, request)
    const key = request.userId ?? name
    if (
      seen.has(key) ||
      assigned.some(
        ([student, id, address]) =>
          id === enrollment ||
          address === email ||
          id === `ESP.${request.id}` ||
          (!request.userId && student === name),
      )
    )
      return false
    seen.add(key)
    return true
  })
}

export function assignClassStudents(profile: Profile, target: CourseClass | number, ids: number[]) {
  requireAction("class.write", profile)
  transactDemo((data) => {
    const creating = typeof target !== "number"
    const row = creating ? { ...target } : data.classData.find((item) => item.id === target)
    if (!row) throw Error("Turma não encontrada.")
    const course = data.courseData.find((item) =>
      row.courseId ? item.id === row.courseId : item.title === row.course,
    )
    if (!course) throw Error("Selecione um curso cadastrado.")
    if (
      creating &&
      (!row.name.trim() ||
        !row.room.trim() ||
        !validDateRange(row.start, row.end) ||
        data.classData.some((item) => item.id === row.id))
    )
      throw Error("Revise o nome, a sala e o período da turma.")
    const roster = data.mockClassRosters[row.id] ?? []
    const capacity = row.capacity ?? row.students
    if (!Number.isInteger(capacity) || capacity < 1 || roster.length + ids.length > capacity)
      throw Error("A seleção excede a capacidade da turma.")
    const eligible = availableEnrollments(course.id, data)
    if (new Set(ids).size !== ids.length) throw Error("Aluno duplicado.")
    const added = ids.map((id) => {
      const request = eligible.find((item) => item.id === id)
      if (!request) throw Error("Selecione alunos aprovados e disponíveis neste curso.")
      return rosterEntry(data, request)
    })
    data.mockClassRosters[row.id] = [...roster, ...added]
    row.students = roster.length + added.length
    row.courseId = course.id
    if (creating) data.classData.unshift(row)
    course.classes = data.classData.filter((item) =>
      item.courseId ? item.courseId === course.id : item.course === course.title,
    ).length
  })
}
