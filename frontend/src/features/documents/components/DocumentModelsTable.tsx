import type { DocumentModel } from "./documentArchiveTypes"

const gridTemplateColumns =
  "minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 0.6fr) minmax(0, 0.8fr) minmax(0, 0.8fr)"

export function DocumentModelsTable({
  models,
  onView,
  onEdit,
}: {
  models: DocumentModel[]
  onView: (model: DocumentModel) => void
  onEdit: (model: DocumentModel) => void
}) {
  return (
    <section className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-3">
        <h2 className="text-base font-extrabold">Registros</h2>
        <span className="text-xs text-muted">
          {models.length} {models.length === 1 ? "arquivo" : "arquivos"}
        </span>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[34rem]">
          <div
            className="grid grid-cols-5 gap-3 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600"
            style={{ gridTemplateColumns }}
          >
            <span>Modelo</span>
            <span>Tipo</span>
            <span>Versão</span>
            <span>Situação</span>
            <span>Ação</span>
          </div>
          {models.map((model, index) => (
            <div
              key={model.id}
              className="grid grid-cols-5 items-center gap-3 border-t border-slate-200 px-3 py-2 text-xs"
              style={{ gridTemplateColumns }}
            >
              <span className="min-w-0 truncate" title={model.name}>
                {model.name}
              </span>
              <span className="min-w-0 break-words">{model.type}</span>
              <span className="min-w-0 break-words">{model.version}</span>
              <span className="min-w-0">
                <span className="rounded-full bg-teal-soft px-2 py-1 text-xs font-bold text-teal-dark">
                  {model.status}
                </span>
              </span>
              <button
                type="button"
                onClick={() => (index === 0 ? onView(model) : onEdit(model))}
                className="w-fit font-bold text-teal-dark underline underline-offset-2"
              >
                {index === 0 ? "Visualizar" : "Editar"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
