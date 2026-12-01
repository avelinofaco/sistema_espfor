import type { RegistrationRequest } from "../../shared/types"
import type { AuxiliaryItem } from "../settings/types"
import { normalizeCpf, normalizeEmail, type AuthAccount } from "./identity.ts"

export const publicProfiles = [
  { value: "Aluno", label: "Aluno" },
  { value: "Professor", label: "Professor" },
  { value: "Facilitador", label: "Palestrante" },
] as const

export type PublicRegistrationInput = {
  name: string
  email: string
  cpf: string
  profile: string
  unitId: string
  professionId: string
  password: string
  confirmation: string
}

export function registrationOptions(items: AuxiliaryItem[]) {
  const active = items.filter((item) => item.active)
  return {
    units: active.filter((item) => item.category === "healthUnits" || item.category === "sectors"),
    professions: active.filter((item) => item.category === "professions"),
  }
}

// Validate at the service boundary, not only in the browser form.
export function buildRegistration(
  input: PublicRegistrationInput,
  accounts: AuthAccount[],
  items: AuxiliaryItem[],
  id: number,
): RegistrationRequest {
  const profile = publicProfiles.find((option) => option.value === input.profile)?.value
  if (!profile) throw Error("Selecione um perfil permitido no cadastro público.")
  const name = input.name.trim().replace(/\s+/g, " ")
  const email = normalizeEmail(input.email)
  const cpf = normalizeCpf(input.cpf)
  if (!name) throw Error("Informe o nome completo.")
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Error("Informe um e-mail válido.")
  if (!cpf) throw Error("Informe um CPF com 11 dígitos.")
  if (!input.password.trim()) throw Error("Informe uma senha de demonstração não vazia.")
  if (input.password !== input.confirmation) throw Error("As senhas não coincidem.")
  if (
    accounts.some(
      (account) =>
        normalizeEmail(account.email) === email ||
        account.aliases?.some((alias) => normalizeEmail(alias) === email),
    )
  )
    throw Error("Este e-mail já possui cadastro.")
  if (accounts.some((account) => account.cpf !== undefined && normalizeCpf(account.cpf) === cpf))
    throw Error("Este CPF já possui cadastro.")
  const options = registrationOptions(items)
  const unit = options.units.find((item) => item.id === input.unitId)
  if (!unit) throw Error("Selecione uma unidade ou setor ativo.")
  const profession = options.professions.find((item) => item.id === input.professionId)
  if ((profile !== "Aluno" || input.professionId) && !profession)
    throw Error("Selecione uma categoria profissional ativa.")
  // Preserve the labels used by the existing approval queue; never persist passwords.
  return {
    id,
    name,
    email,
    cpf,
    profile,
    unit: unit.name,
    profession: profession?.name ?? "Não se aplica",
    role: profile === "Aluno" ? "Aluno" : profession!.name,
    status: "Pendente",
  }
}
