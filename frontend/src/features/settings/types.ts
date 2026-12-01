export type { SessionUser } from "@/shared/types"

export type AuxiliaryCategory = "healthUnits" | "sectors" | "professions" | "assessmentTypes"
export type AuxiliaryItem = {
  id: string
  category: AuxiliaryCategory
  name: string
  active: boolean
}
