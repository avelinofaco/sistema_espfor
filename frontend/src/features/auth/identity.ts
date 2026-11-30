import type { Profile, RegistrationRequest, SessionUser } from "../../shared/types"
import { demoAccounts } from "./demoAccounts.ts"

export type AccessStatus = "Ativo" | "Pendente" | "Recusado" | "Bloqueado"
export type InstitutionalAccount = {
  id: number
  name: string
  email: string
  profile: string
  credentialState: string
  status: string
}
export const initialManagers: InstitutionalAccount[] = [
  {
    id: 1,
    name: "Carla Souza",
    email: "carla@espfor.fortaleza.ce.gov.br",
    profile: "Coordenador",
    credentialState: "Configurada",
    status: "Ativa",
  },
  {
    id: 2,
    name: "Renata Lima",
    email: "renata@espfor.fortaleza.ce.gov.br",
    profile: "Secretária",
    credentialState: "Configurada",
    status: "Ativa",
  },
]
export const managersKey = "espfor.demo.v1.preference.managers"
export const blockedAccountsKey = "espfor.demo.v1.preference.blockedAccounts"
export type AuthAccount = SessionUser & {
  userId: string
  email: string
  cpf?: string
  aliases?: string[]
  status: AccessStatus
}
const profiles: Profile[] = [
  "Aluno",
  "Coordenador",
  "Professor",
  "Secretária",
  "Facilitador",
  "Administrador",
]
export const normalizeEmail = (email: string) => email.trim().toLowerCase()
export function normalizeCpf(value: string) {
  const trimmed = value.trim()
  if (!/^[\d.\-\s]+$/.test(trimmed)) return null
  const digits = trimmed.replace(/\D/g, "")
  return digits.length === 11 ? digits : null
}

export function buildAccounts(
  registrations: RegistrationRequest[],
  managers: InstitutionalAccount[],
  blockedIds: string[] = [],
): AuthAccount[] {
  const accounts: AuthAccount[] = []
  for (const [email, demo] of Object.entries(demoAccounts)) {
    if (!demo.userId) continue
    const existing = accounts.find((account) => account.userId === demo.userId)
    if (existing) existing.aliases = [...(existing.aliases ?? []), email]
    else accounts.push({ ...demo, userId: demo.userId, email, status: "Ativo" })
  }
  for (const request of registrations) {
    if (!profiles.includes(request.profile)) continue
    accounts.push({
      userId: `registration-${request.id}`,
      name: request.name,
      email: normalizeEmail(request.email),
      cpf: request.cpf,
      profile: request.profile,
      status:
        request.status === "Aprovado"
          ? "Ativo"
          : request.status === "Pendente"
            ? "Pendente"
            : "Recusado",
    })
  }
  for (const manager of managers) {
    if (!profiles.includes(manager.profile as Profile)) continue
    accounts.push({
      userId: `institutional-${manager.id}`,
      name: manager.name,
      email: normalizeEmail(manager.email),
      profile: manager.profile as Profile,
      status: manager.status === "Ativa" || manager.status === "Ativo" ? "Ativo" : "Bloqueado",
    })
  }
  return accounts.map((account) =>
    blockedIds.includes(account.userId) ? { ...account, status: "Bloqueado" } : account,
  )
}

export function toSessionUser(account: AuthAccount): SessionUser {
  return {
    userId: account.userId,
    name: account.name,
    email: account.email,
    profile: account.profile,
  }
}

export function authenticateIdentity(
  accounts: AuthAccount[],
  identifier: string,
  password: string,
): SessionUser {
  if (!identifier.trim() || !password.trim())
    throw Error("Informe seu e-mail ou CPF e uma senha não vazia.")
  const email = normalizeEmail(identifier)
  const cpf = normalizeCpf(identifier)
  const matches = accounts.filter(
    (account) =>
      account.email === email ||
      account.aliases?.includes(email) ||
      (cpf !== null && account.cpf !== undefined && normalizeCpf(account.cpf) === cpf),
  )
  if (matches.length !== 1)
    throw Error("Conta não encontrada ou identificação duplicada. Confira seus dados.")
  const account = matches[0]
  if (account.status === "Pendente")
    throw Error("Seu cadastro ainda está em análise. Aguarde a aprovação.")
  if (account.status === "Recusado")
    throw Error("Seu cadastro foi recusado. Entre em contato com o suporte.")
  if (account.status === "Bloqueado")
    throw Error("Sua conta está bloqueada. Entre em contato com o suporte.")
  return toSessionUser(account)
}

export function resolveIdentity(accounts: AuthAccount[], userId: string): SessionUser | null {
  const account = accounts.find((item) => item.userId === userId)
  return account?.status === "Ativo" ? toSessionUser(account) : null
}
