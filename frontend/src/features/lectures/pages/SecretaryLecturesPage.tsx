import { useState, type FormEvent } from "react"
import { nextDemoId, replaceDemo } from "@/mocks/commands"
import { mockLectures, mockRegistrationRequests } from "@/mocks/legacyData"
import type { Lecture } from "@/shared/types"
import { LectureDraftDialog } from "../components/LectureDraftDialog"
import { LectureManagementHeader } from "../components/LectureManagementHeader"
import { LectureRegistry } from "../components/LectureRegistry"
import { LectureStats } from "../components/LectureStats"

export function SecretaryLecturesPage({ onChange }: { onChange: () => void }) {
  const [lectures, setLectures] = useState(() => [...mockLectures])
  const [showForm, setShowForm] = useState(false)
  const approvedSpeakers = mockRegistrationRequests.filter(
    (item) => item.profile === "Facilitador" && item.status === "Aprovado",
  )
  const speakerOptions = approvedSpeakers.length ? approvedSpeakers : [{ name: "Lívia Andrade" }]

  function sync(next: Lecture[]) {
    replaceDemo("mockLectures", next)
    setLectures(next)
    onChange()
  }

  function createLecture(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const speaker = String(form.get("speaker"))
    const approvedSpeaker = approvedSpeakers.find((item) => item.name === speaker)
    const lecture: Lecture = {
      id: nextDemoId(),
      title: String(form.get("title")),
      date: String(form.get("date")),
      time: String(form.get("time")),
      location: String(form.get("location")),
      capacity: Number(form.get("capacity")),
      speaker,
      pin: String(Math.floor(1000 + Math.random() * 9000)),
      attendanceOpen: false,
      certificatesIssued: false,
      participants: [
        {
          name: speaker,
          cpf: approvedSpeaker?.cpf ?? "34567890123",
          unit: approvedSpeaker?.unit ?? "Instituição convidada",
          role: "Facilitador",
          present: false,
        },
      ],
    }

    sync([lecture, ...lectures])
    setShowForm(false)
  }

  return (
    <div className="mx-auto max-w-7xl">
      <LectureManagementHeader onNewLecture={() => setShowForm(true)} />
      <LectureStats lectures={lectures} />
      <LectureRegistry lectures={lectures} />
      {showForm && (
        <LectureDraftDialog
          speakerOptions={speakerOptions.map((speaker) => speaker.name)}
          onClose={() => setShowForm(false)}
          onSubmit={createLecture}
        />
      )}
    </div>
  )
}
