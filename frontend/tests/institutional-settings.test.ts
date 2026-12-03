import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
let data: Map<string, string>
beforeEach(() => {
  data = new Map()
  vi.resetModules()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  })
})
afterEach(() => vi.unstubAllGlobals())
describe("ADM-02: parâmetros institucionais", () => {
  it("valida, autoriza e persiste os dados para outros módulos", async () => {
    const service = await import("../src/features/settings/services")
    expect(service.getInstitutionalSettings().logo).toBe("/espfor.jpg")
    const input = {
      ...service.getInstitutionalSettings(),
      name: " Escola Exemplo ",
      acronym: " EE ",
      managerName: "Maria",
      header: "Cabeçalho",
      footer: "Rodapé",
      logo: "data:image/png;base64,dGVzdA==",
    }
    expect(() => service.saveInstitutionalSettings("Secretária", input)).toThrow("não autorizada")
    expect(() =>
      service.saveInstitutionalSettings("Administrador", { ...input, managerName: " " }),
    ).toThrow("responsável")
    expect(() =>
      service.saveInstitutionalSettings("Administrador", { ...input, name: "a".repeat(81) }),
    ).toThrow("nome deve ter no máximo")
    expect(() =>
      service.saveInstitutionalSettings("Administrador", { ...input, acronym: "a".repeat(16) }),
    ).toThrow("sigla deve ter no máximo")
    service.saveInstitutionalSettings("Administrador", input)
    vi.resetModules()
    const restored = await import("../src/features/settings/services")
    expect(restored.getInstitutionalSettings()).toMatchObject({
      name: "Escola Exemplo",
      acronym: "EE",
      header: "Cabeçalho",
      footer: "Rodapé",
      logo: input.logo,
    })
  })
  it("preserva coleções existentes ao adicionar os parâmetros a dados antigos", async () => {
    const original = await import("../src/mocks/legacyData")
    original.transactDemo((draft) => {
      draft.projectData[0].name = "Projeto existente"
    })
    const old = JSON.parse(data.get(original.demoStateKey)!)
    delete old.data.institutionalSettings
    data.set(original.demoStateKey, JSON.stringify(old))
    vi.resetModules()
    const restored = await import("../src/mocks/legacyData")
    expect(restored.readDemo().projectData[0].name).toBe("Projeto existente")
    expect(restored.readDemo().institutionalSettings.acronym).toBe("ESPFOR")
    expect(restored.readDemo().institutionalSettings.logo).toBe("/espfor.jpg")
  })
})
