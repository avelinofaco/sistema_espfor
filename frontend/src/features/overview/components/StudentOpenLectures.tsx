import { updateDemo, insertDemo, nextDemoId } from "@/mocks/commands"
import { ModalFrame } from "@/shared/ui/ModalFrame"
import { Icon } from "@/shared/ui/Icon"
import { useState, type FormEvent } from "react"
import { mockLectures, mockRegistrationRequests } from "@/mocks/legacyData"
import type { Lecture, SessionUser } from "@/shared/types"
import { formatLectureDate, mockCpfForUser } from "@/features/overview/legacyHelpers"

function formatCpf(cpf: string) {
  const digits = cpf.replace(/\D/g, "")
  return digits.length === 11 ? digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : cpf
}

export function StudentOpenLectures({
  user,
  onLectureChange,
}: {
  user: SessionUser
  onLectureChange: () => void
}) {
  const [, setLectureVersion] = useState(0)
  const [enrollmentLecture, setEnrollmentLecture] = useState<Lecture | null>(null)
  const [attendanceLecture, setAttendanceLecture] = useState<Lecture | null>(null)
  const [pinError, setPinError] = useState("")

  const registration = mockRegistrationRequests.find((item) => item.name === user.name)
  const studentCpf = mockCpfForUser(user)
  const enrollmentAvailableSeats = enrollmentLecture
    ? Math.max(
        enrollmentLecture.capacity -
          enrollmentLecture.participants.filter((item) => item.role === "Aluno").length,
        0,
      )
    : 0

  function refreshLectures() {
    setLectureVersion((value) => value + 1)
    onLectureChange()
  }

  return (
    <>
      <section className="mt-6 rounded-2xl border border-brand-orange/20 bg-orange-soft/70 p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-orange">
            <Icon name="calendar" className="size-4" />
          </span>
          <div>
            <h2 className="text-xs font-extrabold text-brand-orange">
              Palestras com Inscrições Abertas
            </h2>
            <p className="mt-0.5 text-xs text-muted">Vagas para eventos e encontros da ESPFOR</p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {mockLectures.map((lecture) => {
            const enrolledCount = lecture.participants.filter(
              (item) => item.role === "Aluno",
            ).length
            const availableSeats = Math.max(lecture.capacity - enrolledCount, 0)
            const participant = lecture.participants.find(
              (item) => item.cpf === studentCpf && item.role === "Aluno",
            )
            return (
              <div
                key={lecture.id}
                className="grid min-h-[7rem] gap-3 rounded-xl bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <div className="break-words text-xs font-extrabold leading-5">
                    {lecture.title}
                  </div>
                  <div className="mt-1 break-words text-xs leading-5 text-muted">
                    {formatLectureDate(lecture.date)} · {lecture.time} · {lecture.location}
                  </div>
                  <div className="mt-2 text-xs font-bold text-brand-teal">
                    {availableSeats}{" "}
                    {availableSeats === 1 ? "vaga disponível" : "vagas disponíveis"}
                  </div>
                </div>
                {participant ? (
                  lecture.attendanceOpen && !participant.present ? (
                    <button
                      onClick={() => {
                        setPinError("")
                        setAttendanceLecture(lecture)
                      }}
                      className="w-full shrink-0 rounded-lg bg-brand-teal px-3 py-2 text-xs font-extrabold text-white sm:w-auto"
                    >
                      Registrar Minha Presença
                    </button>
                  ) : (
                    <span
                      className={`badge shrink-0 justify-self-start sm:justify-self-end ${
                        participant.present ? "badge-teal" : "badge-blue"
                      }`}
                    >
                      {participant.present ? "Presente" : "Inscrito"}
                    </span>
                  )
                ) : (
                  <button
                    onClick={() => setEnrollmentLecture(lecture)}
                    disabled={availableSeats === 0}
                    className="w-full shrink-0 rounded-lg bg-brand-orange px-3 py-2 text-xs font-extrabold text-white disabled:bg-slate-300 sm:w-auto"
                  >
                    Inscrever-se
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {enrollmentLecture && (
        <ModalFrame label="Inscrição em palestra" onClose={() => setEnrollmentLecture(null)}>
          <section
            className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl"
            style={{ maxWidth: "27rem" }}
          >
            <header className="flex items-center justify-between border-b border-slate-200 px-3 py-3">
              <h2 className="text-sm font-extrabold">Inscrição em palestra</h2>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setEnrollmentLecture(null)}
                className="flex size-7 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-ink transition hover:bg-slate-50"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none">
                  <path
                    d="m4 4 8 8m0-8-8 8"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.5"
                  />
                </svg>
              </button>
            </header>
            <form
              onSubmit={(event: FormEvent) => {
                event.preventDefault()
                const form = new FormData(event.currentTarget as HTMLFormElement)
                const unit = String(form.get("unit"))
                if (
                  !enrollmentLecture.participants.some(
                    (participant) => participant.cpf === studentCpf,
                  )
                ) {
                  updateDemo("mockLectures", (row) => row.id === enrollmentLecture.id, {
                    participants: [
                      ...enrollmentLecture.participants,
                      {
                        name: user.name,
                        cpf: studentCpf,
                        unit,
                        role: "Aluno",
                        present: false,
                        userId: user.userId,
                      },
                    ],
                  })
                }
                insertDemo("mockUserNotifications", {
                  id: nextDemoId(),
                  requestId: enrollmentLecture.id,
                  user: user.name,
                  title: "Inscrição em palestra confirmada",
                  message: `Sua inscrição em ${enrollmentLecture.title} foi confirmada.`,
                })
                setEnrollmentLecture(null)
                refreshLectures()
              }}
              className="space-y-2 p-3"
            >
              <div className="space-y-0.5">
                <p className="break-words text-xs font-extrabold">{enrollmentLecture.title}</p>
                <p className="text-muted" style={{ fontSize: "0.65rem" }}>
                  {formatLectureDate(enrollmentLecture.date)} · {enrollmentLecture.time} ·{" "}
                  {enrollmentLecture.location}
                </p>
                <p className="font-bold text-brand-teal" style={{ fontSize: "0.65rem" }}>
                  {enrollmentAvailableSeats}{" "}
                  {enrollmentAvailableSeats === 1 ? "vaga disponível" : "vagas disponíveis"}
                </p>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <label>
                  <span
                    className="block text-xs font-bold"
                    style={{ fontSize: "0.65rem", marginBottom: "0.4375rem" }}
                  >
                    Nome
                  </span>
                  <input
                    readOnly
                    value={user.name}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
                    style={{ height: "1.625rem", fontSize: "0.7rem" }}
                  />
                </label>
                <label>
                  <span
                    className="block text-xs font-bold"
                    style={{ fontSize: "0.65rem", marginBottom: "0.4375rem" }}
                  >
                    CPF
                  </span>
                  <input
                    readOnly
                    value={formatCpf(studentCpf)}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
                    style={{ height: "1.625rem", fontSize: "0.7rem" }}
                  />
                </label>
              </div>

              <label className="block">
                <span
                  className="block text-xs font-bold"
                  style={{ fontSize: "0.65rem", marginBottom: "0.4375rem" }}
                >
                  Unidade de Saúde / Setor
                </span>
                <select
                  name="unit"
                  required
                  defaultValue={registration?.unit ?? "UAPS José Walter"}
                  className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
                  style={{ height: "1.625rem", fontSize: "0.7rem" }}
                >
                  {registration?.unit && <option>{registration.unit}</option>}
                  <option>UAPS José Walter</option>
                  <option>Hospital da Mulher</option>
                  <option>Secretaria Municipal da Saúde</option>
                  <option>Distrito de Saúde I</option>
                  <option>Outro setor</option>
                </select>
              </label>

              <label
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-ink"
                style={{ minHeight: "1.625rem", fontSize: "0.7rem" }}
              >
                <input
                  type="checkbox"
                  name="confirmEnrollment"
                  required
                  className="size-3.5 shrink-0 accent-brand-teal"
                />
                Confirmar minha inscrição
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEnrollmentLecture(null)}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-ink transition hover:bg-slate-50"
                  style={{ height: "2.25rem", width: "8rem", fontSize: "0.75rem" }}
                >
                  Cancelar
                </button>
                <button
                  className="inline-flex items-center justify-center rounded-lg bg-brand-orange px-3 text-xs font-extrabold text-white transition hover:bg-orange-dark"
                  style={{ height: "2.25rem", width: "8rem", fontSize: "0.75rem" }}
                >
                  Inscrever-se
                </button>
              </div>
            </form>
          </section>
        </ModalFrame>
      )}

      {attendanceLecture && (
        <ModalFrame label="Registrar presença" onClose={() => setAttendanceLecture(null)}>
          <form
            onSubmit={(event: FormEvent) => {
              event.preventDefault()
              const pin = String(new FormData(event.currentTarget as HTMLFormElement).get("pin"))
              const participant = attendanceLecture.participants.find(
                (item) => item.cpf === studentCpf && item.role === "Aluno",
              )
              if (!attendanceLecture.attendanceOpen || pin !== attendanceLecture.pin) {
                setPinError("Código inválido. Confira o PIN exibido pela organização.")
                return
              }
              if (!participant || participant.present) {
                setPinError("Este CPF já possui um registro de presença.")
                return
              }
              updateDemo("mockLectures", (row) => row.id === attendanceLecture.id, {
                participants: attendanceLecture.participants.map((item) =>
                  item.cpf === studentCpf ? { ...item, present: true } : item,
                ),
              })
              insertDemo("mockUserNotifications", {
                id: nextDemoId(),
                requestId: attendanceLecture.id,
                user: user.name,
                title: "Presença confirmada",
                message: `Sua presença em ${attendanceLecture.title} foi registrada com segurança.`,
              })
              setAttendanceLecture(null)
              refreshLectures()
            }}
            className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl sm:p-8"
          >
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-teal-soft text-brand-teal">
              <Icon name="lock" />
            </span>
            <h2 className="mt-5 text-xl font-extrabold">Registrar minha presença</h2>
            <p className="mt-2 text-xs leading-5 text-muted">
              Digite o PIN informado pela organização. O registro será vinculado ao seu CPF e poderá
              ser feito apenas uma vez.
            </p>
            <input
              name="pin"
              required
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
              className="standalone-input mt-5 text-center text-xl font-extrabold tracking-[0.3em]"
              placeholder="0000"
            />
            {pinError && <p className="mt-3 text-xs font-bold text-brand-orange">{pinError}</p>}
            <button className="primary-button mt-5">Confirmar presença</button>
            <button
              type="button"
              onClick={() => setAttendanceLecture(null)}
              className="mt-3 text-xs font-bold text-muted"
            >
              Cancelar
            </button>
          </form>
        </ModalFrame>
      )}
    </>
  )
}
