import { createContext, useContext, type ReactNode } from "react"
import type { Repository } from "@/shared/types/repository"
import type { Course, Project } from "@/shared/types"
import { mockAcademic } from "@/mocks/repositories/academic"
export interface AcademicServices {
  courses: Repository<Course>
  projects: Repository<Project>
}
const Context = createContext<AcademicServices | null>(null)
export function AcademicProvider({
  children,
  services = mockAcademic,
}: {
  children: ReactNode
  services?: AcademicServices
}) {
  return <Context.Provider value={services}>{children}</Context.Provider>
}
export function useAcademicServices() {
  const value = useContext(Context)
  if (!value) throw new Error("AcademicProvider ausente")
  return value
}
