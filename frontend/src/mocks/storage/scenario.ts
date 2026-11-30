import type { DemoMode } from "./store"
export const mockModeKey = "espfor.demo.v1.mode"
export function getMockMode(): DemoMode {
  const value = localStorage.getItem(mockModeKey)
  return value === "error" || value === "empty" ? value : "normal"
}
export async function waitForMock(write = false) {
  await new Promise((resolve) => setTimeout(resolve, 200))
  const mode = getMockMode()
  if (mode === "error" || (write && mode === "empty"))
    throw new Error("Falha simulada. Altere o cenário em Meu perfil e tente novamente.")
  return mode
}
