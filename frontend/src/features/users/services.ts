import { requireAction } from "@/app/router/permissions"
import { listAuthAccounts, setAccountBlocked } from "@/features/auth/services"
import {
  initialManagers,
  managersKey,
  normalizeEmail,
  type InstitutionalAccount,
} from "@/features/auth/identity"
import { nextDemoId } from "@/mocks/commands"
import { collectionRepository } from "@/mocks/repositories/collections"
import type { Profile } from "@/shared/types"

export const mockRegistrationRequestsRepository = collectionRepository("mockRegistrationRequests")
export { listAuthAccounts }
export type InstitutionalProfile = "Coordenador" | "Secretária" | "Administrador"

function managers(): InstitutionalAccount[] {
  const raw = localStorage.getItem(managersKey)
  if (!raw) return structuredClone(initialManagers)
  const value: unknown = JSON.parse(raw)
  if (!Array.isArray(value)) throw Error("Dados de contas institucionais inválidos.")
  return value as InstitutionalAccount[]
}
export function createInstitutionalAccount(
  actor: Profile,
  input: { name: string; email: string; profile: InstitutionalProfile },
) {
  requireAction("user.manage", actor)
  const name = input.name.trim()
  const email = normalizeEmail(input.email)
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw Error("Informe um nome e um e-mail válido.")
  if (!["Coordenador", "Secretária", "Administrador"].includes(input.profile))
    throw Error("Selecione um perfil institucional válido.")
  if (
    listAuthAccounts().some(
      (account) => account.email === email || account.aliases?.includes(email),
    )
  )
    throw Error("Este e-mail já está cadastrado.")
  const rows = managers()
  let id = nextDemoId()
  while (rows.some((row) => row.id === id)) id = nextDemoId()
  rows.push({
    id,
    name,
    email,
    profile: input.profile,
    credentialState: "Redefinição necessária",
    status: "Ativa",
  })
  localStorage.setItem(managersKey, JSON.stringify(rows))
}
export function changeAccountAccess(actor: Profile, userId: string, blocked: boolean) {
  requireAction("user.manage", actor)
  const account = listAuthAccounts().find((item) => item.userId === userId)
  if (!account) throw Error("Conta não encontrada.")
  // Contas antigas podem estar suspensas no cadastro institucional, além da lista de bloqueios.
  if (!blocked && userId.startsWith("institutional-")) {
    const rows = managers()
    const manager = rows.find((item) => `institutional-${item.id}` === userId)
    if (manager && manager.status !== "Ativa" && manager.status !== "Ativo") {
      manager.status = "Ativa"
      localStorage.setItem(managersKey, JSON.stringify(rows))
    }
  }
  setAccountBlocked(actor, userId, blocked)
}
export function requestAccessReset(actor: Profile, userId: string) {
  requireAction("user.manage", actor)
  if (!listAuthAccounts().some((account) => account.userId === userId))
    throw Error("Conta não encontrada.")
  // Apenas demonstrativo: não envia mensagens nem altera senhas.
}
