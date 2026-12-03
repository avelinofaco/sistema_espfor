import { useSyncExternalStore, type ReactNode } from "react"
import { getDemoRevision, subscribeDemo } from "@/mocks/legacyData"
import { InstitutionalBrandContext } from "@/shared/ui/InstitutionalBrandContext"
import { getInstitutionalSettings } from "./services"

export function InstitutionalBrandProvider({ children }: { children: ReactNode }) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const { name, acronym, logo } = getInstitutionalSettings()
  return (
    <InstitutionalBrandContext.Provider value={{ name, acronym, logo }}>
      {children}
    </InstitutionalBrandContext.Provider>
  )
}
