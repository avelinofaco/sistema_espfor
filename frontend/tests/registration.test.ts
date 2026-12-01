import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { PublicRegistrationInput } from "../src/features/auth/registration"

let values: Map<string, string>
let fail: boolean
beforeEach(() => {
  values = new Map()
  fail = false
  vi.resetModules()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (fail) throw Error("Falha no armazenamento")
      values.set(key, value)
    },
    removeItem: (key: string) => values.delete(key),
  })
})
afterEach(() => vi.unstubAllGlobals())

const input: PublicRegistrationInput = {
  name: "  Pessoa   Teste  ",
  email: " TESTE@example.test ",
  cpf: "987.654.321-00",
  profile: "Aluno",
  unitId: "unit-centro",
  professionId: "profession-enfermagem",
  password: "demo123",
  confirmation: "demo123",
}

describe("AUTH-02: cadastro público", () => {
  it.each(["Aluno", "Professor", "Facilitador"])(
    "persiste cadastro %s pendente e impede login",
    async (profile) => {
      const auth = await import("../src/features/auth/services")
      const data = await import("../src/mocks/legacyData")
      const request = auth.submitPublicRegistration({ ...input, profile })
      expect(request).toMatchObject({
        name: "Pessoa Teste",
        email: "teste@example.test",
        cpf: "98765432100",
        profile,
        status: "Pendente",
        unit: "UAPS Centro",
        profession: "Enfermagem",
      })
      expect(data.mockRegistrationRequests).toContainEqual(request)
      expect(data.readDemo().mockRegistrationRequests).toContainEqual(request)
      expect(values.get(data.demoStateKey)).not.toContain(input.password)
      expect(() => auth.loginWithIdentity(request.email, "demo123")).toThrow("em análise")
      expect(() => auth.loginWithIdentity(request.cpf, "demo123")).toThrow("em análise")
      vi.resetModules()
      const restored = await import("../src/mocks/legacyData")
      const restoredAuth = await import("../src/features/auth/services")
      expect(restored.readDemo().mockRegistrationRequests).toContainEqual(request)
      expect(() => restoredAuth.loginWithIdentity(request.email, "demo123")).toThrow("em análise")
      restored.transactDemo((draft) => {
        draft.mockRegistrationRequests.find((row) => row.id === request.id)!.status = "Aprovado"
      })
      expect(restoredAuth.loginWithIdentity(request.email, "demo123").profile).toBe(profile)
    },
  )
  it("rejeita perfis institucionais e valores adulterados", async () => {
    const { submitPublicRegistration } = await import("../src/features/auth/services")
    for (const profile of [
      "Administrador",
      "Coordenador",
      "Secretária",
      "Secretário",
      "",
      "Outro",
    ]) {
      expect(() => submitPublicRegistration({ ...input, profile })).toThrow("perfil permitido")
    }
  })
  it("valida campos e permite categoria não aplicável para aluno", async () => {
    const { submitPublicRegistration } = await import("../src/features/auth/services")
    for (const [changes, message] of [
      [{ name: "   " }, "nome completo"],
      [{ email: "invalido" }, "e-mail válido"],
      [{ cpf: "123" }, "11 dígitos"],
      [{ password: "   ", confirmation: "   " }, "não vazia"],
      [{ confirmation: "outra" }, "não coincidem"],
      [{ unitId: "" }, "unidade ou setor"],
      [{ profile: "Professor", professionId: "" }, "categoria profissional"],
      [{ profile: "Facilitador", professionId: "" }, "categoria profissional"],
    ] as const)
      expect(() => submitPublicRegistration({ ...input, ...changes })).toThrow(message)
    expect(submitPublicRegistration({ ...input, professionId: "" }).profession).toBe(
      "Não se aplica",
    )
  })
  it("impede duplicatas de todas as origens, inclusive alias e CPF com máscara", async () => {
    const { submitPublicRegistration } = await import("../src/features/auth/services")
    const { createInstitutionalAccount } = await import("../src/features/users/services")
    createInstitutionalAccount("Administrador", {
      name: "Conta",
      email: "nova@example.test",
      profile: "Coordenador",
    })
    for (const email of [
      " ALUNO@ESPFOR.DEMO ",
      "facilitador@espfor.demo",
      "CARLA@ESPFOR.FORTALEZA.CE.GOV.BR",
      "juliana@aluno.edu.br",
      "nova@example.test",
    ]) {
      expect(() => submitPublicRegistration({ ...input, email })).toThrow("e-mail já possui")
    }
    expect(() => submitPublicRegistration({ ...input, cpf: "123.456.789-01" })).toThrow(
      "CPF já possui",
    )
    submitPublicRegistration(input)
    expect(() => submitPublicRegistration({ ...input, cpf: "98765432101" })).toThrow(
      "e-mail já possui",
    )
    expect(() =>
      submitPublicRegistration({ ...input, email: "outra@example.test", cpf: "98765432100" }),
    ).toThrow("CPF já possui")
  })
  it("usa as opções reais da ADM-03, rejeita opções inativas e mantém histórico", async () => {
    const auth = await import("../src/features/auth/services")
    const settings = await import("../src/features/settings/services")
    const item = {
      id: "novo-setor",
      name: "Setor de teste",
      category: "sectors" as const,
      active: true,
    }
    settings.saveAuxiliaryItem("Administrador", item)
    expect(auth.getRegistrationOptions().units).toContainEqual(item)
    const request = auth.submitPublicRegistration({ ...input, unitId: item.id })
    settings.saveAuxiliaryItem("Administrador", { ...item, active: false })
    expect(auth.getRegistrationOptions().units).not.toContainEqual(item)
    expect(() =>
      auth.submitPublicRegistration({
        ...input,
        email: "outro@example.test",
        cpf: "98765432101",
        unitId: item.id,
      }),
    ).toThrow("unidade ou setor ativo")
    expect(() =>
      auth.submitPublicRegistration({
        ...input,
        email: "outro@example.test",
        cpf: "98765432101",
        professionId: "assessment-prova",
      }),
    ).toThrow("categoria profissional ativa")
    const { readDemo } = await import("../src/mocks/legacyData")
    expect(readDemo().mockRegistrationRequests.find((row) => row.id === request.id)?.unit).toBe(
      item.name,
    )
  })
  it("não cria cadastro se o armazenamento falhar", async () => {
    const auth = await import("../src/features/auth/services")
    const { readDemo } = await import("../src/mocks/legacyData")
    const before = readDemo().mockRegistrationRequests
    fail = true
    expect(() => auth.submitPublicRegistration(input)).toThrow("Falha no armazenamento")
    expect(readDemo().mockRegistrationRequests).toEqual(before)
    fail = false
    expect(auth.submitPublicRegistration(input).status).toBe("Pendente")
  })
})
