import { describe, expect, it } from "vitest"
import { canView, canManage, dashboardPath } from "../src/app/router/permissions"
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
})
