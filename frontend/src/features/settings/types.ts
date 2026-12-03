export type { SessionUser } from "@/shared/types"

export type AuxiliaryCategory = "healthUnits" | "sectors" | "professions" | "assessmentTypes"
export type AuxiliaryItem = {
  id: string
  category: AuxiliaryCategory
  name: string
  active: boolean
}

export type InstitutionalSettings = {
  name: string
  acronym: string
  address: string
  email: string
  phone: string
  managerName: string
  managerRole: string
  header: string
  footer: string
  logo: string
}
