import type { FormEvent, ReactNode } from "react"

export function LectureDraftForm({
  title = "Salvar rascunho",
  speakerOptions,
  onSubmit,
  onCancel,
  onClose,
}: {
  title?: string
  speakerOptions: string[]
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
  onClose?: () => void
}) {
  return (
    <section
      className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
      style={{ maxWidth: "27rem" }}
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-3">
        <h2 className="text-sm font-extrabold text-ink">{title}</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex size-7 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-ink hover:bg-slate-50"
          >
            ×
          </button>
        )}
      </div>
      <form onSubmit={onSubmit} className="space-y-2 p-3">
        <div className="grid grid-cols-2 gap-2">
          <LectureField label="Título">
            <input
              name="title"
              required
              className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
              style={{ height: "1.625rem", fontSize: "0.7rem" }}
              placeholder="Digite aqui"
            />
          </LectureField>
          <LectureField label="Data">
            <input
              name="date"
              type="date"
              required
              className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
              style={{ height: "1.625rem", fontSize: "0.7rem" }}
            />
          </LectureField>
          <LectureField label="Horário">
            <input
              name="time"
              type="time"
              required
              className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
              style={{ height: "1.625rem", fontSize: "0.7rem" }}
            />
          </LectureField>
          <LectureField label="Local ou link">
            <input
              name="location"
              required
              className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
              style={{ height: "1.625rem", fontSize: "0.7rem" }}
              placeholder="Digite aqui"
            />
          </LectureField>
          <LectureField label="Limite de vagas">
            <input
              name="capacity"
              type="number"
              min="1"
              required
              className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
              style={{ height: "1.625rem", fontSize: "0.7rem" }}
            />
          </LectureField>
          <LectureField label="Palestrante aprovado">
            <select
              name="speaker"
              className="block w-full rounded-lg border border-slate-300 bg-white px-2 text-ink"
              style={{ height: "1.625rem", fontSize: "0.7rem" }}
            >
              {speakerOptions.map((speaker) => (
                <option key={speaker}>{speaker}</option>
              ))}
            </select>
          </LectureField>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-ink hover:bg-slate-50"
            style={{ height: "2.25rem", width: "8rem", fontSize: "0.75rem" }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-brand-orange text-xs font-extrabold text-white hover:bg-orange-dark"
            style={{ height: "2.25rem", width: "8rem", fontSize: "0.75rem" }}
          >
            Salvar rascunho
          </button>
        </div>
      </form>
    </section>
  )
}

function LectureField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span
        className="block text-xs font-bold"
        style={{ fontSize: "0.65rem", marginBottom: "0.4375rem" }}
      >
        {label}
      </span>
      {children}
    </label>
  )
}
