import { resetDemoCollections } from "../legacyData"
import { collectionRepository } from "./collections"
import { mockModeKey, getMockMode } from "../storage/scenario"
export { getMockMode }
export const mockKeys = { mode: mockModeKey }
export const mockAcademic = {
  courses: collectionRepository("courseData"),
  projects: collectionRepository("projectData"),
}
export async function resetAcademicDemo() {
  resetDemoCollections()
  for (const key of Object.keys(localStorage))
    if (key.startsWith("espfor.demo.")) localStorage.removeItem(key)
  sessionStorage.removeItem("espfor.demo.session.v1")
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase("espfor-demo-files-v1")
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error("Feche outras abas do sistema antes de resetar."))
  })
  window.location.assign("/login")
}
