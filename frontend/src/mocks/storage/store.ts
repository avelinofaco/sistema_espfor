export type StoragePort = Pick<Storage, "getItem" | "setItem" | "removeItem">
export type DemoMode = "normal" | "empty" | "error"
export const clone = <T>(value: T): T => structuredClone(value)
export function createStore<T extends object>(options: {
  key: string
  seed: T
  storage: StoragePort
  validate?: (value: unknown) => value is T
}) {
  const { key, seed, storage, validate } = options
  let state = clone(seed)
  try {
    const raw = storage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (
        parsed.version === 1 &&
        (validate ? validate(parsed.data) : parsed.data && typeof parsed.data === "object")
      )
        state = clone(parsed.data)
    }
  } catch {
    /* invalid demo storage falls back to the seed */
  }
  const listeners = new Set<() => void>()
  return {
    read: () => clone(state),
    transaction<R>(change: (draft: T) => R): R {
      const draft = clone(state)
      const result = change(draft)
      // Persist first: a storage failure or failed validation leaves state unchanged.
      if (validate && !validate(draft)) throw new Error("Dados de demonstração inválidos.")
      storage.setItem(key, JSON.stringify({ version: 1, data: draft }))
      state = clone(draft)
      for (const listener of listeners) listener()
      return clone(result)
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    reset() {
      storage.removeItem(key)
      state = clone(seed)
      for (const listener of listeners) listener()
    },
  }
}
