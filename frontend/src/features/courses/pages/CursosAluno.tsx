import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import type { FormEvent } from "react"
import { useCourses } from "../services"
import { requestEnrollment } from "@/features/enrollment/services"
import type { Course, CourseEnrollmentPeriod, EnrollmentRequest, SessionUser } from "@/shared/types"
import {
  mockEnrollmentPeriods,
  mockEnrollmentRequests,
  subscribeDemo,
  getDemoRevision,
} from "@/mocks/legacyData"
import { Toast } from "@/shared/ui/Toast"
import { Icon } from "@/shared/ui/Icon"
import { PageHeading } from "@/shared/ui/PageHeading"

type CatalogCourse = Course & {
  enrollmentPeriod: CourseEnrollmentPeriod | null
  places: number
  request: EnrollmentRequest | undefined
  open: boolean
}

const today = () => new Date().toISOString().slice(0, 10)

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(
    new Date(`${value}T12:00:00`),
  )
}

function enrollmentPeriodLabel(period: CourseEnrollmentPeriod | null) {
  return period
    ? `${formatDate(period.start)} a ${formatDate(period.end)}`
    : "Período no detalhe do curso"
}

function matchesStudent(request: EnrollmentRequest, user: SessionUser) {
  return request.userId ? request.userId === user.userId : request.student === user.name
}

export function CursosAluno({ user }: { user: SessionUser }) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const repository = useCourses()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "open" | "mine">("all")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const locked = useRef(false)
  const autoSelected = useRef(false)

  const courses: CatalogCourse[] = repository.rows.map((course) => {
    const period = mockEnrollmentPeriods[course.id] ?? mockEnrollmentPeriods[course.title] ?? null
    const approved = mockEnrollmentRequests.filter(
      (request) =>
        (request.courseId ? request.courseId === course.id : request.course === course.title) &&
        request.status === "Aprovada",
    ).length
    const request = mockEnrollmentRequests.find(
      (item) =>
        matchesStudent(item, user) &&
        (item.courseId ? item.courseId === course.id : item.course === course.title),
    )
    return {
      ...course,
      enrollmentPeriod: period,
      places: Math.max(0, course.vacancies - approved),
      request,
      open: Boolean(
        course.status === "Ativo" &&
        period &&
        period.start <= today() &&
        period.end >= today() &&
        course.vacancies - approved > 0,
      ),
    }
  })

  useEffect(() => {
    if (!autoSelected.current && courses.length) {
      autoSelected.current = true
      setSelectedId(courses.find((course) => course.open && !course.request)?.id ?? null)
    }
  }, [courses])

  const pendingCount = courses.filter((course) => course.request?.status === "Pendente").length
  const approvedCount = courses.filter((course) => course.request?.status === "Aprovada").length
  const selectedCourse = courses.find((course) => course.id === selectedId) ?? null
  const visibleCourses = courses.filter((course) => {
    const matchesQuery = `${course.title} ${course.project} ${course.description ?? ""}`
      .toLocaleLowerCase("pt-BR")
      .includes(query.trim().toLocaleLowerCase("pt-BR"))
    if (!matchesQuery) return false
    if (filter === "open") return course.open && !course.request
    if (filter === "mine") return Boolean(course.request)
    return true
  })

  function selectCourse(course: CatalogCourse) {
    setSelectedId(course.id)
    setConfirmed(false)
    setError("")
  }

  async function submitEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedCourse || locked.current) return
    if (!confirmed) {
      setError("Confirme que leu as informações do curso.")
      return
    }
    if (!selectedCourse.open || selectedCourse.request) {
      setError("Este curso não está disponível para inscrição.")
      return
    }
    locked.current = true
    setBusy(true)
    setError("")
    try {
      await requestEnrollment(user, selectedCourse.id)
      setConfirmed(false)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Cursos"
        title="Cursos disponíveis"
        description="Escolha suas capacitações e acompanhe as inscrições."
        action={
          <label className="flex h-11 min-w-44 items-center gap-2 rounded-xl bg-orange-dark px-3 text-white">
            <Icon name="search" className="size-4 shrink-0" />
            <input
              aria-label="Buscar curso"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-xs font-bold outline-none placeholder:text-white/80"
              placeholder="Buscar curso"
            />
          </label>
        }
      />

      <div className="mt-5 flex flex-wrap gap-2">
        {(
          [
            ["open", "Inscrições abertas"],
            ["mine", "Minhas inscrições"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(filter === value ? "all" : value)}
            className={`h-10 rounded-xl border px-4 text-xs font-extrabold transition ${
              filter === value
                ? "border-brand-teal bg-teal-soft text-teal-dark"
                : "border-brand-teal/40 bg-white text-teal-dark hover:bg-teal-soft/50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <section aria-label="Resumo das inscrições" className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 border-t-2 border-t-brand-orange bg-white p-3">
          <div className="text-xs font-bold text-muted">Inscrições pendentes</div>
          <div className="mt-1 text-xl font-extrabold">{pendingCount}</div>
        </div>
        <div className="rounded-xl border border-slate-200 border-t-2 border-t-brand-teal bg-white p-3">
          <div className="text-xs font-bold text-muted">Aprovadas</div>
          <div className="mt-1 text-xl font-extrabold">{approvedCount}</div>
        </div>
      </section>

      {repository.loading ? (
        <p role="status" className="mt-5 text-sm text-muted">
          Carregando cursos...
        </p>
      ) : repository.error ? (
        <Toast kind="error">{repository.error}</Toast>
      ) : (
        <section
          aria-label="Catálogo de cursos"
          className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3"
        >
          {visibleCourses.map((course) => {
            const situation = course.request?.status ?? (course.open ? "Aberta" : "Encerrada")
            return (
              <article
                key={course.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="bg-teal-soft px-3 py-3 text-xs font-extrabold text-teal-dark">
                  Capacitação · {situation}
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <h2 className="text-base font-extrabold leading-snug">{course.title}</h2>
                  {course.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">
                      {course.description}
                    </p>
                  )}
                  <div className="mt-2 space-y-1 text-xs text-muted">
                    <div>{course.hours}h</div>
                    <div>{course.places} disponíveis</div>
                    <div>{enrollmentPeriodLabel(course.enrollmentPeriod)}</div>
                    <div>{course.schedule}</div>
                  </div>
                  {course.request ? (
                    <button
                      type="button"
                      onClick={() => selectCourse(course)}
                      className="secondary-button mt-3 h-10 w-full px-3 text-xs"
                    >
                      Acompanhar · {course.request.status}
                    </button>
                  ) : course.open ? (
                    <button
                      type="button"
                      onClick={() => selectCourse(course)}
                      className="primary-button mt-3 h-10 rounded-lg px-3 text-xs"
                    >
                      Solicitar inscrição
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="secondary-button mt-3 h-10 w-full px-3 text-xs"
                    >
                      Indisponível
                    </button>
                  )}
                </div>
              </article>
            )
          })}
          {!visibleCourses.length && (
            <p className="col-span-full rounded-xl border border-slate-200 bg-white p-5 text-sm text-muted">
              Nenhum curso encontrado para este filtro.
            </p>
          )}
        </section>
      )}

      <form
        onSubmit={(event) => void submitEnrollment(event)}
        className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-extrabold">Solicitar inscrição</h2>
          <span className="text-xs text-muted">Detalhe / formulário</span>
        </div>
        <div className="p-3">
          {selectedCourse ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold">
                  Curso
                  <input
                    readOnly
                    value={selectedCourse.title}
                    className="compact-input mt-1 bg-slate-100 text-muted"
                  />
                </label>
                <label className="text-xs font-bold">
                  Período
                  <input
                    readOnly
                    value={enrollmentPeriodLabel(selectedCourse.enrollmentPeriod)}
                    className="compact-input mt-1 bg-slate-100 text-muted"
                  />
                </label>
                <label className="text-xs font-bold">
                  Carga horária
                  <input
                    readOnly
                    value={`${selectedCourse.hours}h`}
                    className="compact-input mt-1 bg-slate-100 text-muted"
                  />
                </label>
              </div>
              <div className="mt-3 grid gap-2 text-xs text-muted sm:grid-cols-3">
                <p>
                  <span className="font-bold text-ink">Horários:</span> {selectedCourse.schedule}
                </p>
                <p>
                  <span className="font-bold text-ink">Vagas:</span> {selectedCourse.places}{" "}
                  disponíveis
                </p>
                <p>
                  <span className="font-bold text-ink">Descrição:</span>{" "}
                  {selectedCourse.description || "Sem descrição informada."}
                </p>
              </div>
              {selectedCourse.request && (
                <p
                  role="status"
                  className="mt-3 rounded-lg bg-teal-soft px-3 py-2 text-xs font-bold text-teal-dark"
                >
                  Status da solicitação: {selectedCourse.request.status}
                </p>
              )}
              {error && (
                <div className="mt-3">
                  <Toast kind="error">{error}</Toast>
                </div>
              )}
              {!selectedCourse.request && selectedCourse.open && (
                <label className="mt-3 flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(event) => setConfirmed(event.target.checked)}
                    required
                  />
                  Li as informações do curso
                </label>
              )}
            </>
          ) : (
            <p className="py-2 text-xs text-muted">
              Selecione um curso aberto para consultar os detalhes e solicitar a inscrição.
            </p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedId(null)
                setConfirmed(false)
                setError("")
              }}
              className="secondary-button h-10 px-4 text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={
                !selectedCourse || !selectedCourse.open || Boolean(selectedCourse.request) || busy
              }
              className="primary-button h-10 w-auto rounded-lg px-4 text-xs"
            >
              {busy ? "Enviando..." : "Solicitar inscrição"}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
