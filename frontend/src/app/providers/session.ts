import { useState } from "react"
import type { SessionUser } from "@/shared/types"
import { roleSlug } from "@/app/router/permissions"
const key = "espfor.demo.session.v1"
function load(): SessionUser | null {
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    const u = JSON.parse(raw)
    return typeof u.name === "string" && Object.prototype.hasOwnProperty.call(roleSlug, u.profile)
      ? u
      : null
  } catch {
    return null
  }
}
export function useDemoSession() {
  const [user, setUser] = useState<SessionUser | null>(load)
  function update(next: SessionUser | null) {
    if (next) sessionStorage.setItem(key, JSON.stringify(next))
    else sessionStorage.removeItem(key)
    setUser(next)
  }
  return { user, update }
}
