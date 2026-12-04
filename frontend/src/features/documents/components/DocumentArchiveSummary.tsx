export function DocumentArchiveSummary({
  modelCount,
  issuedDocumentCount,
}: {
  modelCount: number
  issuedDocumentCount: number
}) {
  return (
    <section className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="Resumo do arquivo">
      <article
        className="rounded-xl border border-slate-200 bg-white p-4"
        style={{ borderTopColor: "var(--color-brand-orange)", borderTopWidth: 2 }}
      >
        <div className="text-sm font-medium text-ink">Modelos</div>
        <div className="mt-1 text-2xl font-extrabold leading-none">{modelCount}</div>
      </article>
      <article
        className="rounded-xl border border-slate-200 bg-white p-4"
        style={{ borderTopColor: "var(--color-brand-teal)", borderTopWidth: 2 }}
      >
        <div className="text-sm font-medium text-ink">Documentos emitidos</div>
        <div className="mt-1 text-2xl font-extrabold leading-none">{issuedDocumentCount}</div>
      </article>
    </section>
  )
}
