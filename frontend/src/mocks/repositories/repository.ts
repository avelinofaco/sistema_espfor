import type { Entity, Repository } from "../../shared/types/repository.ts"
export type MockMode = "normal" | "empty" | "error"
export type StoragePort = Pick<Storage, "getItem" | "setItem" | "removeItem">
export function createMockRepository<T extends Entity>(options: {
  key: string
  seed: T[]
  storage: StoragePort
  mode: () => MockMode
  latency?: number
  sync?: (rows: T[]) => void
}): Repository<T> {
  const { key, seed, storage, mode, sync } = options
  const clone = <V>(value: V): V => structuredClone(value)
  let rows = clone(seed)
  try {
    const raw = storage.getItem(key)
    if (raw) {
      const data = JSON.parse(raw)
      if (
        data.version === 1 &&
        Array.isArray(data.rows) &&
        data.rows.every((row: T) => typeof row.id === "string")
      )
        rows = data.rows
    }
  } catch {
    /* fixture fallback */
  }
  sync?.(clone(rows))
  async function wait() {
    await new Promise<void>((resolve) => setTimeout(resolve, options.latency ?? 200))
    if (mode() === "error") throw new Error("Falha simulada. Tente novamente.")
  }
  function commit(next: T[]) {
    storage.setItem(key, JSON.stringify({ version: 1, rows: next }))
    rows = clone(next)
    sync?.(clone(rows))
  }
  return {
    async list() {
      await wait()
      return mode() === "empty" ? [] : clone(rows)
    },
    async get(id) {
      await wait()
      return mode() === "empty" ? null : clone(rows.find((row) => row.id === id) ?? null)
    },
    async create(data) {
      await wait()
      if (mode() === "empty") throw new Error("Desative o cenário vazio para gravar.")
      if (rows.some((row) => row.id === data.id)) throw new Error("ID duplicado")
      commit([clone(data), ...rows])
      return clone(data)
    },
    async update(id, data) {
      await wait()
      if (mode() === "empty") throw new Error("Desative o cenário vazio para gravar.")
      if (id !== data.id || !rows.some((row) => row.id === id))
        throw new Error("Registro não encontrado")
      commit(rows.map((row) => (row.id === id ? clone(data) : row)))
      return clone(data)
    },
  }
}
