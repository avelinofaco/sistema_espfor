import { useAcademicServices } from "@/app/providers/AcademicProvider"
import { useRepository } from "@/shared/lib/useRepository"
export function useCourses() {
  return useRepository(useAcademicServices().courses)
}
