import type { DocumentArchiveTab } from "./documentArchiveTypes"

export function DocumentArchiveHeader({
  activeTab,
  onTabChange,
  onNewModel,
}: {
  activeTab: DocumentArchiveTab
  onTabChange: (tab: DocumentArchiveTab) => void
  onNewModel: () => void
}) {
  return (
    <>
      <header>
        <div className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-teal-dark">
          <span className="h-px w-5 bg-brand-teal" />
          Arquivo de documentos
        </div>
        <h1 className="text-3xl font-extrabold tracking-[-0.02em]">Modelos oficiais e arquivo</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Gerencie modelos e consulte documentos já emitidos.
        </p>
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onNewModel}
          className="inline-flex h-9 items-center justify-center rounded-lg bg-brand-orange px-3 text-xs font-extrabold text-white transition hover:bg-orange-dark"
        >
          Novo modelo
        </button>
        <button
          type="button"
          aria-pressed={activeTab === "models"}
          onClick={() => onTabChange("models")}
          className={`inline-flex h-9 items-center justify-center rounded-lg border px-3 text-xs font-bold transition ${
            activeTab === "models"
              ? "border-brand-teal bg-white text-teal-dark"
              : "border-slate-300 bg-white text-teal-dark hover:bg-teal-soft"
          }`}
        >
          Modelos
        </button>
        <button
          type="button"
          aria-pressed={activeTab === "issued"}
          onClick={() => onTabChange("issued")}
          className={`inline-flex h-9 items-center justify-center rounded-lg border px-3 text-xs font-bold transition ${
            activeTab === "issued"
              ? "border-brand-teal bg-white text-teal-dark"
              : "border-slate-300 bg-white text-teal-dark hover:bg-teal-soft"
          }`}
        >
          Emitidos
        </button>
      </div>
    </>
  )
}
