import { useCallback, useEffect, useReducer, useRef } from "react"
import type { Entity, Repository } from "../types/repository"
type State<T> = { rows: T[]; loading: boolean; busy: boolean; error: string | null }
type Action<T> =
  | { type: "loading" }
  | { type: "busy" }
  | { type: "loaded"; rows: T[] }
  | { type: "saved"; row: T; create: boolean }
  | { type: "error"; message: string }
function reduce<T extends Entity>(state: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case "loading":
      return { ...state, loading: true, error: null }
    case "busy":
      return { ...state, busy: true, error: null }
    case "loaded":
      return { ...state, rows: action.rows, loading: false }
    case "saved":
      return {
        ...state,
        busy: false,
        rows: action.create
          ? [action.row, ...state.rows]
          : state.rows.map((row) => (row.id === action.row.id ? action.row : row)),
      }
    case "error":
      return { ...state, loading: false, busy: false, error: action.message }
  }
}
const message = (error: unknown) => (error instanceof Error ? error.message : "Erro inesperado")
export function useRepository<T extends Entity>(repo: Repository<T>) {
  const [state, dispatch] = useReducer(reduce<T>, {
    rows: [],
    loading: true,
    busy: false,
    error: null,
  })
  const locked = useRef(false)
  const reload = useCallback(async () => {
    if (locked.current) return
    dispatch({ type: "loading" })
    try {
      dispatch({ type: "loaded", rows: await repo.list() })
    } catch (error) {
      dispatch({ type: "error", message: message(error) })
    }
  }, [repo])
  useEffect(() => {
    void reload()
  }, [reload])
  async function save(row: T, create: boolean) {
    if (locked.current) return null
    locked.current = true
    dispatch({ type: "busy" })
    try {
      const saved = create ? await repo.create(row) : await repo.update(row.id, row)
      dispatch({ type: "saved", row: saved, create })
      return saved
    } catch (error) {
      dispatch({ type: "error", message: message(error) })
      return null
    } finally {
      locked.current = false
    }
  }
  return { ...state, reload, save }
}
