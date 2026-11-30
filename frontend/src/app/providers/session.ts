import { useEffect, useState, useSyncExternalStore } from "react"
import type { SessionUser } from "@/shared/types"
import { getDemoRevision, subscribeDemo } from "@/mocks/legacyData"
import { resolveSessionUser } from "@/features/auth/services"
import { restoreSession, saveSession } from "@/features/auth/sessionStorage"

export function useDemoSession() {
  const [savedUser, setUser] = useState<SessionUser | null>(() =>
    restoreSession(sessionStorage, resolveSessionUser),
  )
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  let user: SessionUser | null = null
  if (savedUser?.userId) {
    try {
      const account = resolveSessionUser(savedUser.userId)
      if (account) user = { ...account, name: savedUser.name }
    } catch {
      // Falha ao consultar a identidade: não liberar rota privada.
    }
  }
  const sessionInvalid = savedUser !== null && user === null
  useEffect(() => {
    if (sessionInvalid) {
      try {
        saveSession(sessionStorage, null)
      } catch {
        // A sessão em memória também deve ser encerrada.
      }
      setUser(null)
    }
  }, [sessionInvalid])
  function update(next: SessionUser | null) {
    if (!next) {
      saveSession(sessionStorage, null)
      setUser(null)
      return
    }
    const account = next.userId ? resolveSessionUser(next.userId) : null
    if (!account) throw Error("Conta sem acesso autorizado.")
    saveSession(sessionStorage, account)
    setUser({ ...account, name: next.name })
  }
  return { user, update }
}
