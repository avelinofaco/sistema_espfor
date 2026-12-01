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

describe("ADM-03: tabelas auxiliares", () => {
  it("valida, persiste, edita e desativa itens consultáveis por categoria", async () => {
    const service = await import("../src/features/settings/services")
    const item = {
      id: "teste",
      category: "assessmentTypes" as const,
      name: " Seminário ",
      active: true,
    }
    service.saveAuxiliaryItem("Administrador", item)
    expect(
      service
        .listAuxiliaryItems("assessmentTypes", { activeOnly: true })
        .find((row) => row.id === item.id)?.name,
    ).toBe("Seminário")
    expect(() =>
      service.saveAuxiliaryItem("Administrador", { ...item, id: "duplicate", name: "seminário" }),
    ).toThrow("Já existe")
    expect(() => service.saveAuxiliaryItem("Administrador", { ...item, name: "  " })).toThrow(
      "Informe",
    )
    expect(() => service.saveAuxiliaryItem("Professor", item)).toThrow("não autorizada")
    service.saveAuxiliaryItem("Administrador", { ...item, name: "Seminário final", active: false })
    vi.resetModules()
    const reloaded = await import("../src/features/settings/services")
    expect(
      reloaded.listAuxiliaryItems("assessmentTypes").find((row) => row.id === item.id),
    ).toMatchObject({ name: "Seminário final", active: false })
    expect(
      reloaded
        .listAuxiliaryItems("assessmentTypes", { activeOnly: true })
        .some((row) => row.id === item.id),
    ).toBe(false)
  })
  it("permite trocar a categoria e verifica duplicidade no destino", async () => {
    const service = await import("../src/features/settings/services")
    const item = { id: "mover", category: "sectors" as const, name: "Prova", active: true }
    service.saveAuxiliaryItem("Administrador", item)
    expect(() =>
      service.saveAuxiliaryItem("Administrador", { ...item, category: "assessmentTypes" }),
    ).toThrow("Já existe")
    service.saveAuxiliaryItem("Administrador", { ...item, category: "professions" })
    vi.resetModules()
    const reloaded = await import("../src/features/settings/services")
    expect(reloaded.listAuxiliaryItems("sectors").some((row) => row.id === item.id)).toBe(false)
    expect(reloaded.listAuxiliaryItems("professions").find((row) => row.id === item.id)?.name).toBe(
      "Prova",
    )
  })
  it("exclui o item de forma persistente e exige permissão de administrador", async () => {
    const service = await import("../src/features/settings/services")
    const item = {
      id: "excluir",
      category: "sectors" as const,
      name: "Setor temporário",
      active: true,
    }
    service.saveAuxiliaryItem("Administrador", item)
    expect(() => service.deleteAuxiliaryItem("Professor", item.id)).toThrow("não autorizada")
    service.deleteAuxiliaryItem("Administrador", item.id)
    expect(() => service.deleteAuxiliaryItem("Administrador", item.id)).toThrow("não encontrado")
    vi.resetModules()
    const reloaded = await import("../src/features/settings/services")
    expect(reloaded.listAuxiliaryItems("sectors").some((row) => row.id === item.id)).toBe(false)
  })
  it("adiciona a coleção ao armazenamento antigo sem perder os dados existentes", async () => {
    const original = await import("../src/mocks/legacyData")
    original.transactDemo((draft) => {
      draft.projectData[0].name = "Projeto preservado"
    })
    const old = JSON.parse(data.get(original.demoStateKey)!)
    delete old.data.auxiliaryItems
    data.set(original.demoStateKey, JSON.stringify(old))
    vi.resetModules()
    const migrated = await import("../src/mocks/legacyData")
    expect(migrated.readDemo().projectData[0].name).toBe("Projeto preservado")
    expect(migrated.readDemo().auxiliaryItems.length).toBeGreaterThan(0)
    migrated.transactDemo((draft) => {
      draft.auxiliaryItems[0].name = "Unidade alterada"
    })
    expect(JSON.parse(data.get(migrated.demoStateKey)!).data.projectData[0].name).toBe(
      "Projeto preservado",
    )
  })
})
