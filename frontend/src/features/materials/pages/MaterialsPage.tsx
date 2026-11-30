import { ModalFrame } from "@/shared/ui/ModalFrame"
import { saveDemoFile, downloadDemoFile } from "@/mocks/storage/files"
import { DemoFilePreview } from "@/features/documents/components/DemoFilePreview"
import { insertDemo, nextDemoId } from "@/mocks/commands"
import { FormEvent, useState } from "react"
import { Icon } from "@/shared/ui/Icon"
import { PageHeading } from "@/shared/ui/PageHeading"
import {
  mockRegistrationRequests,
  projectData,
  courseData,
  mockEnrollmentRequests,
  mockUserNotifications,
  mockEmailNotifications,
  mockLectures,
  mockLectureMaterials,
  mockMaterials,
  studentData,
  classData,
  mockAuditLogs,
} from "@/mocks/legacyData"
import { IconName, LectureMaterial, Profile, RegistrationStatus, SessionUser } from "@/shared/types"
import {
  mockCpfForUser,
  downloadDocument,
  downloadExport,
  formatLectureDate,
} from "@/features/overview/legacyHelpers"

export function MaterialsPage({
  readOnly = false,
  user,
}: {
  readOnly?: boolean
  user?: SessionUser
}) {
  const [materials, setMaterials] = useState(() => [...mockMaterials])
  const [selectedMaterial, setSelectedMaterial] = useState<(typeof mockMaterials)[number] | null>(
    null,
  )
  const [selectedLectureMaterial, setSelectedLectureMaterial] = useState<LectureMaterial | null>(
    null,
  )
  const [publishingCourse, setPublishingCourse] = useState(courseData[0]?.title ?? "")
  const [materialCourseFilter, setMaterialCourseFilter] = useState(courseData[0]?.title ?? "")
  const [materialType, setMaterialType] = useState("Slides")
  const visibleMaterials = readOnly
    ? materials.filter((item) => item.course === materialCourseFilter)
    : materials
  const studentCpf = user ? mockCpfForUser(user) : ""
  const enrolledLectures =
    readOnly && user
      ? mockLectures.filter((lecture) =>
          lecture.participants.some(
            (participant) =>
              participant.role === "Aluno" &&
              (participant.cpf === studentCpf || participant.name === user.name),
          ),
        )
      : []
  const lectureMaterials = mockLectureMaterials.filter((material) =>
    enrolledLectures.some((lecture) => lecture.id === material.lectureId),
  )
  async function submit(event: FormEvent) {
    event.preventDefault()
    const target = event.currentTarget as HTMLFormElement
    const form = new FormData(target)
    const file = form.get("file") as File
    let fileId: string | undefined
    if (file?.size && materialType !== "Prova") {
      try {
        fileId = await saveDemoFile(file)
      } catch (error) {
        window.alert(String(error))
        return
      }
    }
    const material = {
      fileId,
      id: nextDemoId(),
      title: String(form.get("title")),
      type: String(form.get("type")),
      course: String(form.get("course")),
      className: String(form.get("className")),
      file: materialType === "Prova" ? "Sem arquivo" : file?.name || "arquivo-material.pdf",
      date: new Intl.DateTimeFormat("pt-BR").format(new Date()),
      evaluationDate: String(form.get("evaluationDate") ?? ""),
    }
    insertDemo("mockMaterials", material)
    if (["Prova", "Trabalho", "Estudo de caso"].includes(material.type))
      insertDemo("mockUserNotifications", {
        id: material.id,
        requestId: material.id,
        role: "Aluno",
        title: `${material.type}: ${material.title}`,
        message: `${material.course} · ${material.className} · ${
          material.type === "Prova" ? "Realização" : "Entrega"
        } em ${new Date(`${material.evaluationDate}T12:00:00`).toLocaleDateString("pt-BR")}.`,
      })
    setMaterials((current) => [material, ...current])
    target.reset()
  }
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Apoio pedagógico"
        title="Materiais acadêmicos"
        description={
          readOnly
            ? "Consulte os slides, trabalhos, provas e conteúdos publicados pelos professores."
            : "Publique slides, trabalhos, provas e materiais complementares para suas turmas."
        }
        action={
          <span className="badge badge-teal">{readOnly ? "Perfil Aluno" : "Perfil Professor"}</span>
        }
      />
      <div className="mt-8 grid gap-6">
        {readOnly && (
          <section className="rounded-3xl border border-brand-orange/20 bg-white p-6 shadow-card">
            <div className="flex items-center gap-4">
              <span className="card-icon bg-orange-soft text-brand-orange">
                <Icon name="calendar" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold">Materiais das palestras</h2>
                <p className="mt-1 text-xs text-muted">
                  Slides e referências enviados pelos facilitadores dos eventos em que você está
                  inscrito.
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-5">
              {enrolledLectures.length ? (
                enrolledLectures.map((lecture) => {
                  const published = lectureMaterials.filter(
                    (material) => material.lectureId === lecture.id,
                  )
                  return (
                    <article
                      key={lecture.id}
                      className="overflow-hidden rounded-2xl border border-slate-200"
                    >
                      <div className="flex flex-col justify-between gap-2 bg-orange-soft/60 p-4 sm:flex-row sm:items-center">
                        <div>
                          <h3 className="text-sm font-extrabold">{lecture.title}</h3>
                          <p className="mt-1 text-xs text-muted">
                            {formatLectureDate(lecture.date)} · Facilitador: {lecture.speaker}
                          </p>
                        </div>
                        <span className="badge badge-orange">{published.length} materiais</span>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {published.length ? (
                          published.map((material) => (
                            <div
                              key={material.id}
                              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
                            >
                              <span className="card-icon bg-teal-soft text-brand-teal">
                                <Icon name="document" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-extrabold">{material.type}</div>
                                <div className="mt-1 truncate text-xs text-muted">
                                  {material.fileName}
                                </div>
                              </div>
                              <button
                                onClick={() => setSelectedLectureMaterial(material)}
                                className="rounded-xl bg-blue-soft px-4 py-2.5 text-xs font-extrabold text-brand-blue"
                              >
                                Visualizar
                              </button>
                              <button
                                onClick={() =>
                                  void downloadDemoFile(material.fileId, material.fileName).catch(
                                    (error) => window.alert(String(error)),
                                  )
                                }
                                className="rounded-xl bg-brand-orange px-4 py-2.5 text-xs font-extrabold text-white"
                              >
                                Baixar
                              </button>
                            </div>
                          ))
                        ) : (
                          <div className="p-6 text-center text-xs text-muted">
                            O facilitador ainda não publicou materiais para este encontro.
                          </div>
                        )}
                      </div>
                    </article>
                  )
                })
              ) : (
                <div className="rounded-2xl bg-slate-50 p-8 text-center">
                  <Icon name="folder" className="mx-auto size-8 text-slate-300" />
                  <div className="mt-3 text-xs font-extrabold">Nenhuma palestra inscrita</div>
                  <p className="mt-1 text-xs text-muted">
                    Após se inscrever em uma palestra, os materiais publicados aparecerão aqui.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}
        {!readOnly && (
          <form
            onSubmit={submit}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card"
          >
            <div className="flex items-center gap-4">
              <span className="card-icon bg-orange-soft text-brand-orange">
                <Icon name="plus" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold">Adicionar material</h2>
                <p className="mt-1 text-xs text-muted">
                  O conteúdo ficará disponível para os alunos da turma selecionada.
                </p>
              </div>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <label>
                <span className="field-label">Título do material</span>
                <input
                  name="title"
                  required
                  className="standalone-input"
                  placeholder="Ex.: Slides da aula 01"
                />
              </label>
              <label>
                <span className="field-label">Curso</span>
                <select
                  name="course"
                  value={publishingCourse}
                  onChange={(event) => setPublishingCourse(event.target.value)}
                  className="standalone-input"
                >
                  {courseData.map((course) => (
                    <option key={course.title}>{course.title}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="field-label">Turma</span>
                <select name="className" className="standalone-input">
                  {classData
                    .filter((item) => item.course === publishingCourse)
                    .map((item) => (
                      <option key={item.id}>{item.name}</option>
                    ))}
                </select>
              </label>
              <label>
                <span className="field-label">Tipo</span>
                <select
                  name="type"
                  value={materialType}
                  onChange={(event) => setMaterialType(event.target.value)}
                  className="standalone-input"
                >
                  <option>Slides</option>
                  <option>Trabalho</option>
                  <option>Estudo de caso</option>
                  <option>Prova</option>
                  <option>Vídeo</option>
                  <option>Material complementar</option>
                </select>
              </label>
              {["Prova", "Trabalho", "Estudo de caso"].includes(materialType) && (
                <label>
                  <span className="field-label">
                    {materialType === "Prova" ? "Data de realização" : "Data limite para entrega"}
                  </span>
                  <input name="evaluationDate" required type="date" className="standalone-input" />
                </label>
              )}
              {materialType !== "Prova" && (
                <label className="block cursor-pointer rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 xl:col-span-2">
                  <span className="field-label">
                    {materialType === "Vídeo" ? "Arquivo de vídeo" : "Arquivo"}
                  </span>
                  <input
                    name="file"
                    required
                    type="file"
                    accept={
                      materialType === "Vídeo"
                        ? "video/mp4,video/webm,video/quicktime"
                        : ".pdf,.ppt,.pptx,.doc,.docx"
                    }
                    className="block w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-teal-soft file:px-3 file:py-2 file:text-xs file:font-bold file:text-teal-dark"
                  />
                  <span className="mt-2 block text-xs text-muted">
                    {materialType === "Vídeo"
                      ? "Formatos aceitos: MP4, WebM ou MOV."
                      : "Formatos aceitos: PDF, PowerPoint ou Word."}
                  </span>
                </label>
              )}
              <button className="primary-button self-end xl:w-auto">
                Publicar material <Icon name="arrow" className="size-5" />
              </button>
            </div>
          </form>
        )}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-lg font-extrabold">Materiais publicados</h2>
              <p className="mt-1 text-xs text-muted">{visibleMaterials.length} itens disponíveis</p>
            </div>
            {readOnly && (
              <label className="block w-full max-w-xs">
                <span className="field-label">Selecionar curso</span>
                <select
                  value={materialCourseFilter}
                  onChange={(event) => setMaterialCourseFilter(event.target.value)}
                  className="compact-input h-10"
                >
                  {courseData.map((course) => (
                    <option key={course.title}>{course.title}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="mt-5 space-y-3">
            {visibleMaterials.map((item) => (
              <article
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-100 p-4 sm:flex-row sm:items-center"
              >
                <span
                  className={`card-icon ${
                    item.type === "Prova"
                      ? "bg-orange-soft text-brand-orange"
                      : item.type === "Trabalho"
                        ? "bg-blue-soft text-brand-blue"
                        : "bg-teal-soft text-brand-teal"
                  }`}
                >
                  <Icon name="document" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold">{item.title}</div>
                  <div className="mt-1 truncate text-xs text-muted">
                    {item.course} · {item.className} · {item.file} · {item.date}
                    {item.evaluationDate
                      ? ` · ${
                          item.type === "Prova" ? "Realização" : "Entrega"
                        }: ${new Date(`${item.evaluationDate}T12:00:00`).toLocaleDateString("pt-BR")}`
                      : ""}
                  </div>
                </div>
                <span className="badge badge-blue">{item.type}</span>
                <button
                  onClick={() => setSelectedMaterial(item)}
                  aria-label={`Visualizar ${item.title}`}
                  title={`Visualizar ${item.title}`}
                  className="rounded-lg p-2 text-muted hover:bg-slate-100"
                >
                  <Icon name={readOnly ? "eye" : "more"} className="size-4" />
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
      {selectedMaterial && (
        <ModalFrame label="Material acadêmico" onClose={() => setSelectedMaterial(null)}>
          <section className="w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="badge badge-blue">{selectedMaterial.type}</span>
                <h2 className="mt-3 text-2xl font-extrabold">{selectedMaterial.title}</h2>
                <p className="mt-1 text-xs text-muted">
                  {selectedMaterial.className} · {selectedMaterial.file}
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
              {selectedMaterial.type === "Prova" ? (
                <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-lg">
                  <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-orange-soft text-brand-orange">
                    <Icon name="calendar" className="size-8" />
                  </span>
                  <div className="mt-5 text-lg font-extrabold">Prova agendada</div>
                  <div className="mt-2 text-xs text-muted">
                    Realização em{" "}
                    {new Date(`${selectedMaterial.evaluationDate}T12:00:00`).toLocaleDateString(
                      "pt-BR",
                    )}
                  </div>
                  <p className="mt-5 text-xs leading-5 text-muted">
                    Esta publicação é somente um aviso de data e não possui arquivo anexado.
                  </p>
                </div>
              ) : (
                <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-lg">
                  <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-teal-soft text-brand-teal">
                    <Icon name="document" className="size-8" />
                  </span>
                  <div className="mt-5 text-sm font-extrabold">{selectedMaterial.file}</div>
                  <div className="mt-2 text-xs text-muted">
                    Pré-visualização do material publicado
                  </div>
                  <div className="mx-auto mt-8 h-2 w-4/5 rounded bg-slate-100" />
                  <div className="mx-auto mt-3 h-2 w-3/5 rounded bg-slate-100" />
                  <div className="mx-auto mt-3 h-2 w-4/5 rounded bg-slate-100" />
                </div>
              )}
            </div>
            {selectedMaterial.type !== "Prova" && (
              <div className="mt-5 flex justify-end">
                <button
                  onClick={() =>
                    void downloadDemoFile(selectedMaterial.fileId, selectedMaterial.file).catch(
                      (error) => window.alert(String(error)),
                    )
                  }
                  className="rounded-xl bg-brand-orange px-5 py-3 text-xs font-extrabold text-white"
                >
                  Baixar material
                </button>
              </div>
            )}
          </section>
        </ModalFrame>
      )}
      {selectedLectureMaterial && (
        <ModalFrame label="Material da palestra" onClose={() => setSelectedLectureMaterial(null)}>
          <section className="w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="badge badge-orange">Material de palestra</span>
                <h2 className="mt-3 text-2xl font-extrabold">{selectedLectureMaterial.type}</h2>
                <p className="mt-1 text-xs text-muted">
                  {
                    mockLectures.find((lecture) => lecture.id === selectedLectureMaterial.lectureId)
                      ?.title
                  }{" "}
                  · {selectedLectureMaterial.fileName}
                </p>
              </div>
              <button
                onClick={() => setSelectedLectureMaterial(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
            <div className="mt-6 flex min-h-72 items-center justify-center rounded-2xl bg-slate-100 p-6">
              <DemoFilePreview
                fileId={selectedLectureMaterial.fileId}
                name={selectedLectureMaterial.fileName}
              />
            </div>
          </section>
        </ModalFrame>
      )}
    </div>
  )
}
