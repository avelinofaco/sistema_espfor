import type { SessionUser } from "../../shared/types"
import type { StoragePort } from "../../mocks/storage/store"

export const sessionKey = "espfor.demo.session.v1"
export function saveSession(storage: StoragePort, user: SessionUser | null) {
  if (user?.userId) storage.setItem(sessionKey, JSON.stringify({ userId: user.userId }))
  else storage.removeItem(sessionKey)
}
export function restoreSession(storage: StoragePort, resolve: (id: string) => SessionUser | null) {
  try {
    const raw = storage.getItem(sessionKey)
    if (!raw) return null
    const value = JSON.parse(raw)
    const user = typeof value?.userId === "string" ? resolve(value.userId) : null
    if (!user) storage.removeItem(sessionKey)
    return user
  } catch {
    try {
      storage.removeItem(sessionKey)
    } catch {
      /* storage indisponível */
    }
    return null
  }
}
