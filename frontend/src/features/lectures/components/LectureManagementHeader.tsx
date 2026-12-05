export function LectureManagementHeader({ onNewLecture }: { onNewLecture: () => void }) {
  return (
    <>
      <header>
        <div className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-teal-dark">
          <span className="h-px w-5 bg-brand-teal" />
          Palestras
        </div>
        <h1 className="text-3xl font-extrabold tracking-[-0.02em] text-ink">Gestão de palestras</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Crie palestras, divulgue inscrições aos alunos.
        </p>
      </header>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onNewLecture}
          className="inline-flex h-9 items-center justify-center rounded-lg bg-brand-orange px-3 text-xs font-extrabold text-white transition hover:bg-orange-dark"
        >
          Nova palestra
        </button>
        <button
          type="button"
          className="inline-flex h-9 items-center justify-center rounded-lg border border-brand-teal bg-white px-3 text-xs font-bold text-teal-dark transition hover:bg-teal-soft"
        >
          Filtrar status
        </button>
      </div>
    </>
  )
}
