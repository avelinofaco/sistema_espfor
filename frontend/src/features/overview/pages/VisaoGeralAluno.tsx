import { PageHeading } from "@/shared/ui/PageHeading"
import { mockEnrollmentRequests } from "@/mocks/legacyData"
import type { CalendarEvent, DashboardView, SessionUser } from "@/shared/types"
import { currentDate } from "@/features/overview/legacyHelpers"
import { StudentOpenLectures } from "@/features/overview/components/StudentOpenLectures"
import { StudentStats } from "@/features/overview/components/StudentStats"
import { StudentCoursesOverview } from "@/features/overview/components/StudentCoursesOverview"

export function VisaoGeralAluno({
  user,
  reminders,
  onNavigate,
  onLectureChange,
}: {
  user: SessionUser
  reminders: CalendarEvent[]
  onNavigate: (view: DashboardView) => void
  onLectureChange: () => void
}) {
  const studentReminders = reminders.filter((reminder) => reminder.audience === "Aluno")
  const enrolledCourses = mockEnrollmentRequests.filter(
    (request) => request.student === user.name && request.status === "Aprovada",
  )

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow={currentDate()}
        title={`Olá, ${user.name}!`}
        description="Continue sua jornada de aprendizagem e acompanhe suas atividades."
        action={
          <span className="badge badge-orange">{studentReminders.length} lembretes ativos</span>
        }
      />

      <StudentOpenLectures user={user} onLectureChange={onLectureChange} />
      <StudentStats courseCount={enrolledCourses.length} />
      <StudentCoursesOverview enrolledCourses={enrolledCourses} onNavigate={onNavigate} />
    </div>
  )
}
