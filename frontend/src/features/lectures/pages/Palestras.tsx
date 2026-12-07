import { ModalFrame } from "@/shared/ui/ModalFrame"
import { saveDemoFile, removeDemoFile } from "@/mocks/storage/files"
import { DemoFilePreview } from "@/features/documents/components/DemoFilePreview"
import { insertDemo, removeDemo, nextDemoId } from "@/mocks/commands"
import { useState } from "react"
import { Icon } from "@/shared/ui/Icon"
import { PageHeading } from "@/shared/ui/PageHeading"
import { mockLectures, mockLectureMaterials } from "@/mocks/legacyData"
import { SessionUser, DashboardView, LectureMaterial } from "@/shared/types"
import { formatLectureDate } from "@/features/overview/legacyHelpers"

export function LecturesPage({
  user,
  onNavigate,
}: {
  user: SessionUser
  onNavigate: (view: DashboardView) => void
}) {
  const [lectures, setLectures] = useState(() => [...mockLectures])
  const [showActivityForm, setShowActivityForm] = useState(false)
  const [activities, setActivities] = useState<
    { id: number; title: string; date: string; format: string }[]
  >([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const visibleLectures =
    user.name === "Facilitador"
      ? lectures
      : lectures.filter((lecture) => lecture.speaker === user.name)
  const selectedLecture = lectures.find((lecture) => lecture.id === selectedId) ?? null

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Agenda do facilitador"
        title="Minhas palestras"
        description="Consulte os encontros vinculados a você e acompanhe seus participantes."
        action={
          <button
            onClick={() => setShowActivityForm(true)}
            className="primary-button self-start sm:w-auto"
          >
            <Icon name="plus" className="size-5" /> Criar Atividade
          </button>
        }
      />
      <section className="mt-8 grid gap-5 md:grid-cols-2">
        {visibleLectures.map((lecture) => (
          <article
            key={lecture.id}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="card-icon bg-orange-soft text-brand-orange">
                <Icon name="calendar" />
              </span>
              <span className={`badge ${lecture.attendanceOpen ? "badge-teal" : "badge-blue"}`}>
                {lecture.attendanceOpen ? "Presença liberada" : "Inscrições abertas"}
              </span>
            </div>
            <h2 className="mt-5 text-lg font-extrabold">{lecture.title}</h2>
            <div className="mt-3 space-y-1 text-xs text-muted">
              <p>
                {formatLectureDate(lecture.date)} · {lecture.time}
              </p>
              <p>{lecture.location}</p>
              <p>
                Facilitador: <strong className="text-ink">{lecture.speaker}</strong>
              </p>
              <p>
                {lecture.participants.filter((participant) => participant.role === "Aluno").length}/
                {lecture.capacity} inscritos
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedId(lecture.id)}
                className="rounded-xl bg-ink px-4 py-3 text-xs font-extrabold text-white"
              >
                Ver participantes
              </button>
              <button
                onClick={() => onNavigate("materials")}
                className="rounded-xl bg-teal-soft px-4 py-3 text-xs font-extrabold text-teal-dark"
              >
                Anexar material / slides
              </button>
            </div>
          </article>
        ))}
      </section>
      {activities.length > 0 && (
        <section className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-lg font-extrabold">Minhas Atividades</h2>
          <p className="mt-1 text-xs text-muted">
            Ações próprias, separadas das palestras institucionais vinculadas pela Secretaria.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {activities.map((activity) => (
              <div key={activity.id} className="rounded-2xl bg-slate-50 p-4">
                <div className="text-xs font-extrabold">{activity.title}</div>
                <div className="mt-1 text-xs text-muted">
                  {formatLectureDate(activity.date)} · {activity.format}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {showActivityForm && (
        <ModalFrame label="Nova atividade" onClose={() => setShowActivityForm(false)}>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              setActivities((current) => [
                {
                  id: nextDemoId(),
                  title: String(data.get("title")),
                  date: String(data.get("date")),
                  format: String(data.get("format")),
                },
                ...current,
              ])
              setShowActivityForm(false)
            }}
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-brand-teal">
                  Ação do Facilitador
                </div>
                <h2 className="mt-2 text-2xl font-extrabold">Criar Atividade</h2>
                <p className="mt-1 text-xs text-muted">
                  Esta atividade não será cadastrada como palestra institucional.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowActivityForm(false)}
                className="self-start rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
            <div className="mt-6 space-y-4">
              <label>
                <span className="field-label">Título da atividade</span>
                <input name="title" required className="standalone-input" />
              </label>
              <label>
                <span className="field-label">Data</span>
                <input name="date" type="date" required className="standalone-input" />
              </label>
              <label>
                <span className="field-label">Formato</span>
                <select name="format" className="standalone-input">
                  <option>Encontro online</option>
                  <option>Material orientado</option>
                  <option>Roda de conversa</option>
                </select>
              </label>
              <button className="primary-button">Criar Atividade</button>
            </div>
          </form>
        </ModalFrame>
      )}
      {selectedLecture && (
        <ModalFrame label="Participantes da palestra" onClose={() => setSelectedId(null)}>
          <section className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-brand-teal">
                  Detalhes e inscritos
                </div>
                <h2 className="mt-2 text-2xl font-extrabold">{selectedLecture.title}</h2>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
              <div className="grid grid-cols-[1.2fr_0.7fr_auto] gap-3 bg-slate-50 px-4 py-3 text-xs font-extrabold uppercase">
                <span>Participante</span>
                <span>Perfil</span>
                <span>Status</span>
              </div>
              {selectedLecture.participants.map((participant) => (
                <div
                  key={`${participant.cpf}-${participant.role}`}
                  className="grid grid-cols-[1.2fr_0.7fr_auto] items-center gap-3 border-t border-slate-100 px-4 py-4 text-xs"
                >
                  <div>
                    <strong>{participant.name}</strong>
                    <div className="mt-1 text-xs text-muted">{participant.unit}</div>
                  </div>
                  <span>{participant.role}</span>
                  <span className={`badge ${participant.present ? "badge-teal" : "badge-orange"}`}>
                    {participant.present ? "Presente" : "Pendente"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </ModalFrame>
      )}
    </div>
  )
}

export function SpeakerMaterialsPage({
  user,
  onChange,
}: {
  user: SessionUser
  onChange: () => void
}) {
  const [, setVersion] = useState(0)
  const [selectedMaterial, setSelectedMaterial] = useState<LectureMaterial | null>(null)
  const speakerLectures =
    user.name === "Facilitador"
      ? mockLectures
      : mockLectures.filter((lecture) => lecture.speaker === user.name)
  const materials =
    user.name === "Facilitador"
      ? mockLectureMaterials
      : mockLectureMaterials.filter((material) => material.speaker === user.name)
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Apoio à palestra"
        title="Envio de materiais"
        description="Faça o upload dos slides e das referências bibliográficas de cada encontro."
        action={<span className="badge badge-teal">{materials.length} materiais didáticos</span>}
      />
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <h2 className="text-lg font-extrabold">Adicionar material</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {speakerLectures.map((lecture) => (
            <article key={lecture.id} className="rounded-2xl border border-slate-200 p-5">
              <h3 className="text-sm font-extrabold">{lecture.title}</h3>
              <p className="mt-1 text-xs text-muted">
                {formatLectureDate(lecture.date)} · {lecture.time}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(["Slides", "Referências bibliográficas"] as const).map((type) => (
                  <label
                    key={type}
                    className="cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-brand-teal"
                  >
                    <input
                      type="file"
                      accept={type === "Slides" ? ".pdf,.ppt,.pptx" : ".pdf,.doc,.docx"}
                      className="sr-only"
                      onChange={async (event) => {
                        const input = event.currentTarget
                        const file = input.files?.[0]
                        if (!file) return
                        let fileId: string
                        try {
                          fileId = await saveDemoFile(file)
                        } catch (error) {
                          window.alert(String(error))
                          return
                        }
                        insertDemo("mockLectureMaterials", {
                          id: nextDemoId(),
                          lectureId: lecture.id,
                          speaker: lecture.speaker,
                          type,
                          fileName: file.name,
                          fileId,
                        })
                        setVersion((value) => value + 1)
                        onChange()
                        input.value = ""
                      }}
                    />
                    <Icon name="plus" className="size-5 text-brand-teal" />
                    <span className="mt-3 block text-xs font-extrabold">{type}</span>
                    <span className="mt-1 block text-xs text-muted">Selecionar arquivo</span>
                  </label>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div>
          <h2 className="text-lg font-extrabold">Materiais enviados</h2>
          <p className="mt-1 text-xs text-muted">
            {materials.length} arquivos publicados para os participantes
          </p>
        </div>
        <div className="mt-5 space-y-3">
          {materials.length ? (
            materials.map((material) => (
              <div
                key={material.id}
                className="flex flex-col gap-4 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center"
              >
                <span className="card-icon bg-teal-soft text-brand-teal">
                  <Icon name="document" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold">{material.type}</div>
                  <div className="mt-1 truncate text-xs text-muted">
                    {material.fileName} ·{" "}
                    {mockLectures.find((lecture) => lecture.id === material.lectureId)?.title}
                  </div>
                </div>
                <span className="badge badge-teal self-start sm:self-auto">Enviado</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedMaterial(material)}
                    className="rounded-xl bg-blue-soft px-4 py-2.5 text-xs font-extrabold text-brand-blue"
                  >
                    Visualizar
                  </button>
                  <button
                    onClick={() => {
                      if (material.fileId)
                        void removeDemoFile(material.fileId).catch((error) =>
                          window.alert(String(error)),
                        )
                      const index = mockLectureMaterials.findIndex(
                        (item) => item.id === material.id,
                      )
                      if (index >= 0) removeDemo("mockLectureMaterials", index, 1)
                      if (selectedMaterial?.id === material.id) setSelectedMaterial(null)
                      setVersion((value) => value + 1)
                      onChange()
                    }}
                    className="rounded-xl bg-orange-soft px-4 py-2.5 text-xs font-extrabold text-brand-orange"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl bg-slate-50 p-8 text-center text-xs text-muted">
              Nenhum material enviado.
            </div>
          )}
        </div>
      </section>
      {selectedMaterial && (
        <ModalFrame label="Material da palestra" onClose={() => setSelectedMaterial(null)}>
          <section className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-brand-teal">
                  Pré-visualização do material
                </div>
                <h2 className="mt-2 text-2xl font-extrabold">{selectedMaterial.type}</h2>
                <p className="mt-1 text-xs text-muted">
                  {mockLectures.find((lecture) => lecture.id === selectedMaterial.lectureId)?.title}{" "}
                  · {selectedMaterial.fileName}
                </p>
              </div>
              <button
                onClick={() => setSelectedMaterial(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
            <div className="mt-6 flex min-h-80 items-center justify-center rounded-2xl bg-slate-100 p-6">
              <DemoFilePreview fileId={selectedMaterial.fileId} name={selectedMaterial.fileName} />
            </div>
          </section>
        </ModalFrame>
      )}
    </div>
  )
}
