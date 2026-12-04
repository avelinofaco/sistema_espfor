import { describe, expect, it } from "vitest"
import { canView, canManage, dashboardPath } from "../src/app/router/permissions"
import { navigation } from "../src/app/router/navigation"
describe("permissões de demonstração", () => {
  it("aluno não acessa administração", () => {
    expect(canView("Aluno", "system")).toBe(false)
    expect(canView("Aluno", "auditLogs")).toBe(false)
  })
  it("secretaria consulta projetos sem editar", () => {
    expect(canView("Secretária", "projects")).toBe(true)
    expect(canManage("Secretária", "projects")).toBe(false)
  })
  it("palestrante usa slug definido", () =>
    expect(dashboardPath("Facilitador")).toBe("/app/palestrante/overview"))
  it("mostra Arquivo de documentos após Documentação no menu", () => {
    const documentsIndex = navigation.findIndex((item) => item.id === "documents")
    expect(navigation[documentsIndex + 1]).toMatchObject({
      id: "documentArchive",
      label: "Arquivo de documentos",
    })
  })
})
