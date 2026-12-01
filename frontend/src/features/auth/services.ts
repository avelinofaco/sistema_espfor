import { requireAction } from "@/app/router/permissions"
import type { Profile } from "@/shared/types"
import { collectionRepository } from "@/mocks/repositories/collections"
import { readDemo, transactDemo } from "@/mocks/legacyData"
import { nextDemoId } from "@/mocks/commands"
import { listAuxiliaryItems } from "@/features/settings/services"
import {
  buildRegistration,
  registrationOptions,
  type PublicRegistrationInput,
} from "./registration"
import {
  authenticateIdentity,
  blockedAccountsKey,
  buildAccounts,
  initialManagers,
  managersKey,
  resolveIdentity,
  type InstitutionalAccount,
} from "./identity"

export const mockRegistrationRequestsRepository = collectionRepository("mockRegistrationRequests")

function readArray<T>(key: string, fallback: T[]): T[] {
  const raw = localStorage.getItem(key)
  if (raw === null) return fallback
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw Error("Dados de acesso inválidos. Procure o suporte.")
  return parsed as T[]
}

// AUTH-02/03 continuam usando o repositório de cadastros existente.
// ADM-01 pode consumir listAuthAccounts e setAccountBlocked sem duplicar identidades.
export function listAuthAccounts() {
  return buildAccounts(
    readDemo().mockRegistrationRequests,
    readArray<InstitutionalAccount>(managersKey, initialManagers),
    readArray<string>(blockedAccountsKey, []),
  )
}

export function loginWithIdentity(identifier: string, password: string) {
  return authenticateIdentity(listAuthAccounts(), identifier, password)
}

export function resolveSessionUser(userId: string) {
  return resolveIdentity(listAuthAccounts(), userId)
}

export function setAccountBlocked(actor: Profile, userId: string, blocked: boolean) {
  requireAction("user.manage", actor)
  if (!listAuthAccounts().some((account) => account.userId === userId))
    throw Error("Conta não encontrada.")
  const ids = new Set(readArray<string>(blockedAccountsKey, []))
  if (blocked) ids.add(userId)
  else ids.delete(userId)
  localStorage.setItem(blockedAccountsKey, JSON.stringify([...ids]))
}

/** AUTH-02: use the same auxiliary tables and identity sources as ADM-03 and AUTH-01. */
export function getRegistrationOptions() {
  return registrationOptions(listAuxiliaryItems(undefined, { activeOnly: true }))
}

export function submitPublicRegistration(input: PublicRegistrationInput) {
  const id = nextDemoId()
  return transactDemo((draft) => {
    // Revalidate against current data and persist in a single synchronous transaction.
    const request = buildRegistration(input, listAuthAccounts(), draft.auxiliaryItems, id)
    draft.mockRegistrationRequests.unshift(request)
    return request
  })
}
