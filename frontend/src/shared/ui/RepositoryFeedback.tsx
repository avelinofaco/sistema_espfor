import { Button } from "./Button"
import { EmptyState } from "./EmptyState"
import { Toast } from "./Toast"
export function RepositoryFeedback({
  state,
}: {
  state: {
    loading: boolean
    busy: boolean
    error: string | null
    rows: unknown[]
    reload: () => Promise<void>
  }
}) {
  if (state.loading)
    return (
      <p role="status" className="my-3 text-sm">
        Carregando registros…
      </p>
    )
  if (state.error)
    return (
      <Toast kind="error">
        {state.error}{" "}
        <Button variant="secondary" disabled={state.busy} onClick={() => void state.reload()}>
          Tentar novamente
        </Button>
      </Toast>
    )
  if (!state.rows.length) return <EmptyState />
  return state.busy ? (
    <p role="status" className="my-3 text-sm">
      Salvando alterações…
    </p>
  ) : null
}
