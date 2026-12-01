import { useState, useSyncExternalStore, type FormEvent } from "react"
import { getDemoRevision, subscribeDemo } from "@/mocks/legacyData"
import { ModalFrame } from "@/shared/ui/ModalFrame"
import { PageHeading } from "@/shared/ui/PageHeading"
import {
  auxiliaryCategoryLabels,
  deleteAuxiliaryItem,
  listAuxiliaryItems,
  saveAuxiliaryItem,
} from "../services"
import type { AuxiliaryCategory, AuxiliaryItem } from "../types"

export function AuxiliaryTablesPage() {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const [category, setCategory] = useState<AuxiliaryCategory | "">("")
  const [selected, setSelected] = useState<AuxiliaryItem | null>(null)
  const [editing, setEditing] = useState<AuxiliaryItem | null>(null)
  const [confirming, setConfirming] = useState<AuxiliaryItem | null>(null)
  const [deleting, setDeleting] = useState<AuxiliaryItem | null>(null)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const items = listAuxiliaryItems(category || undefined).filter(
    (item) =>
      item.name.toLocaleLowerCase("pt-BR").includes(query.trim().toLocaleLowerCase("pt-BR")) &&
      (!status || (status === "active" ? item.active : !item.active)),
  )
  function closeModal() {
    setEditing(null)
    setSelected(null)
    setConfirming(null)
    setDeleting(null)
    setError("")
  }
  function save(item: AuxiliaryItem, success: string) {
    try {
      saveAuxiliaryItem("Administrador", item)
      setCategory(item.category)
      setStatus("")
      setQuery("")
      closeModal()
      setMessage(success)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar o item.")
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (editing) {
      const exists = listAuxiliaryItems().some((item) => item.id === editing.id)
      save(editing, exists ? "Item editado com sucesso." : "Item cadastrado com sucesso.")
    }
  }
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Administração"
        title="Tabelas auxiliares"
        description="Mantenha as opções utilizadas nos formulários do sistema."
        action={null}
      />
      <div className="mt-6">
        <button
          type="button"
          className="primary-button sm:w-auto"
          onClick={() => {
            setError("")
            setMessage("")
            setEditing({
              id: crypto.randomUUID(),
              category: category || "healthUnits",
              name: "",
              active: true,
            })
          }}
        >
          Novo item
        </button>
      </div>
      {message && (
        <p role="status" className="mt-5 rounded-xl bg-teal-soft p-3 text-sm text-teal-dark">
          {message}
        </p>
      )}
      {error && !editing && !confirming && !selected && !deleting && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">Registros</h2>
          <span className="text-xs text-muted">{items.length} registro(s)</span>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,2fr)_1fr_1fr]">
          <label>
            <span className="field-label">Pesquisar por nome</span>
            <input
              className="standalone-input"
              type="search"
              placeholder="Buscar item"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label>
            <span className="field-label">Categoria</span>
            <select
              className="standalone-input"
              value={category}
              onChange={(event) => setCategory(event.target.value as AuxiliaryCategory | "")}
            >
              <option value="">Todas as categorias</option>
              {(Object.keys(auxiliaryCategoryLabels) as AuxiliaryCategory[]).map((key) => (
                <option key={key} value={key}>
                  {auxiliaryCategoryLabels[key]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="field-label">Situação</span>
            <select
              className="standalone-input"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">Todas as situações</option>
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
            </select>
          </label>
        </div>
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100">
          <div
            className="overflow-x-auto"
            role="region"
            aria-label="Tabelas auxiliares"
            tabIndex={0}
          >
            <table className="w-full min-w-[700px] table-fixed text-left text-sm">
              <caption className="sr-only">Tabelas auxiliares</caption>
              <colgroup>
                <col className="w-[35%]" />
                <col className="w-[30%]" />
                <col className="w-[18%]" />
                <col className="w-[17%]" />
              </colgroup>
              <thead className="bg-slate-50 text-xs text-muted">
                <tr>
                  <th scope="col" className="px-5 py-4">
                    Nome
                  </th>
                  <th scope="col" className="px-5 py-4 font-bold">
                    Categoria
                  </th>
                  <th scope="col" className="px-5 py-4">
                    Situação
                  </th>
                  <th scope="col" className="px-5 py-4">
                    Ação
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                  >
                    <td className="break-words px-5 py-4 font-bold text-ink">{item.name}</td>
                    <td className="px-5 py-4">{auxiliaryCategoryLabels[item.category]}</td>
                    <td className="px-5 py-4">
                      <span className={`badge ${item.active ? "badge-teal" : "badge-orange"}`}>
                        {item.active ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        className="font-bold text-teal-dark underline"
                        onClick={() => {
                          setMessage("")
                          setError("")
                          setSelected(item)
                        }}
                      >
                        Gerenciar<span className="sr-only"> {item.name}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {items.length === 0 && (
          <p className="py-6 text-center text-sm text-muted">Nenhum item encontrado.</p>
        )}
      </section>
      {selected && (
        <ModalFrame label={`Gerenciar ${selected.name}`} onClose={closeModal} closeOnBackdrop>
          <div className="relative w-full max-w-xl rounded-3xl bg-white p-6 shadow-card sm:p-8">
            <button
              type="button"
              aria-label="Fechar"
              className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-xl bg-slate-100 text-ink transition hover:bg-slate-200"
              onClick={closeModal}
            >
              <svg
                aria-hidden="true"
                className="size-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
            <h2 className="text-lg font-extrabold">Gerenciar item</h2>
            <div className="mt-5 space-y-2 text-sm">
              <p>
                <strong>Nome:</strong> {selected.name}
              </p>
              <p>
                <strong>Categoria:</strong> {auxiliaryCategoryLabels[selected.category]}
              </p>
              <p>
                <strong>Situação:</strong> {selected.active ? "Ativo" : "Inativo"}
              </p>
            </div>
            {error && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setSelected(null)
                  setEditing(selected)
                  setError("")
                }}
              >
                Editar item
              </button>
              <button
                type="button"
                className={
                  selected.active
                    ? "h-14 rounded-2xl bg-red-700 px-6 text-sm font-extrabold text-white transition hover:bg-red-800"
                    : "secondary-button"
                }
                onClick={() => {
                  if (selected.active) {
                    setSelected(null)
                    setConfirming(selected)
                  } else save({ ...selected, active: true }, "Item reativado.")
                }}
              >
                {selected.active ? "Desativar item" : "Reativar item"}
              </button>
              <button
                type="button"
                className="h-14 rounded-2xl border border-red-700 px-6 text-sm font-extrabold text-red-700 transition hover:bg-red-50"
                onClick={() => {
                  setSelected(null)
                  setError("")
                  setDeleting(selected)
                }}
              >
                Excluir item
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
      {editing && (
        <ModalFrame
          label={
            listAuxiliaryItems().some((item) => item.id === editing.id)
              ? "Editar cadastro auxiliar"
              : "Novo cadastro auxiliar"
          }
          onClose={closeModal}
        >
          <form
            onSubmit={submit}
            className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-card sm:p-8"
          >
            <h2 className="text-lg font-extrabold">
              {listAuxiliaryItems().some((item) => item.id === editing.id)
                ? "Editar item"
                : "Novo item"}
            </h2>
            <label className="mt-5 block">
              <span className="field-label">Categoria</span>
              <select
                className="standalone-input"
                value={editing.category}
                onChange={(event) => {
                  setEditing({ ...editing, category: event.target.value as AuxiliaryCategory })
                  setError("")
                }}
              >
                {(Object.keys(auxiliaryCategoryLabels) as AuxiliaryCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {auxiliaryCategoryLabels[key]}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-5 block">
              <span className="field-label">Nome</span>
              <input
                autoFocus
                required
                className="standalone-input"
                value={editing.name}
                onChange={(event) => setEditing({ ...editing, name: event.target.value })}
              />
            </label>
            {error && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className="secondary-button" onClick={closeModal}>
                Cancelar
              </button>
              <button className="primary-button sm:w-auto">Salvar item</button>
            </div>
          </form>
        </ModalFrame>
      )}
      {deleting && (
        <ModalFrame label="Confirmar exclusão" onClose={closeModal}>
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-card sm:p-8">
            <h2 className="text-lg font-extrabold">Excluir item?</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Tem certeza de que deseja excluir{" "}
              <strong className="text-ink">{deleting.name}</strong>? O registro será removido e não
              poderá ser reativado. Para preservá-lo, escolha desativar.
            </p>
            {error && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className="secondary-button" onClick={closeModal}>
                Cancelar
              </button>
              <button
                type="button"
                className="h-14 rounded-2xl bg-red-700 px-6 text-sm font-extrabold text-white transition hover:bg-red-800"
                onClick={() => {
                  try {
                    deleteAuxiliaryItem("Administrador", deleting.id)
                    closeModal()
                    setMessage("Item excluído.")
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "Não foi possível excluir o item.",
                    )
                  }
                }}
              >
                Sim, excluir
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
      {confirming && (
        <ModalFrame label="Confirmar desativação" onClose={closeModal}>
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-card sm:p-8">
            <h2 className="text-lg font-extrabold">Desativar item?</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Tem certeza de que deseja desativar{" "}
              <strong className="text-ink">{confirming.name}</strong>? O item deixará de aparecer
              nas novas seleções e poderá ser reativado depois.
            </p>
            {error && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className="secondary-button" onClick={closeModal}>
                Cancelar
              </button>
              <button
                type="button"
                className="h-14 rounded-2xl bg-red-700 px-6 text-sm font-extrabold text-white transition hover:bg-red-800"
                onClick={() => save({ ...confirming, active: false }, "Item desativado.")}
              >
                Sim, desativar
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  )
}
