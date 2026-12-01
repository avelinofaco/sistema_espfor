import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Profile } from "../src/shared/types"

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

const input = {
  name: "Pessoa Teste AUTH03",
  email: "auth03@example.test",
  cpf: "98765432100",
  profile: "Aluno",
  unitId: "unit-centro",
  professionId: "profession-enfermagem",
  password: "demo",
  confirmation: "demo",
}

describe("AUTH-03: análise de cadastros", () => {
  it.each(["Aluno", "Professor", "Facilitador"])(
    "coordenação aprova %s e libera login",
    async (profile) => {
      const auth = await import("../src/features/auth/services")
      const users = await import("../src/features/users/services")
      const data = await import("../src/mocks/legacyData")
      const request = auth.submitPublicRegistration({ ...input, profile })
      expect(users.listRegistrationRequests("Coordenador")).toContainEqual(request)
      expect(() => auth.loginWithIdentity(request.email, "demo")).toThrow("em análise")
      const updated = users.reviewRegistration("Coordenador", request.id, "Aprovado")
      expect(updated).toMatchObject({ status: "Aprovado", reviewedBy: "Coordenador" })
      expect(updated.reviewedAt).toBeTruthy()
      expect(auth.loginWithIdentity(request.email, "demo")).toMatchObject({
        profile,
        userId: `registration-${request.id}`,
      })
      expect(auth.loginWithIdentity(request.cpf, "demo").profile).toBe(profile)
      expect(
        data.readDemo().mockEmailNotifications.filter((row) => row.email === request.email),
      ).toHaveLength(1)
      expect(() =>
        users.reviewRegistration("Coordenador", request.id, "Recusado", "Motivo"),
      ).toThrow("não está mais pendente")
      vi.resetModules()
      const restored = await import("../src/features/users/services")
      const restoredAuth = await import("../src/features/auth/services")
      expect(
        restored.listRegistrationRequests("Coordenador").find((row) => row.id === request.id),
      ).toMatchObject({ status: "Aprovado" })
      expect(restoredAuth.loginWithIdentity(request.email, "demo").profile).toBe(profile)
    },
  )

  it("secretaria analisa somente alunos e demais perfis não analisam", async () => {
    const users = await import("../src/features/users/services")
    const auth = await import("../src/features/auth/services")
    const speaker = auth.submitPublicRegistration({ ...input, profile: "Facilitador" })
    const students = users.listRegistrationRequests("Secretária")
    expect(students.every((row) => row.profile === "Aluno")).toBe(true)
    expect(students.some((row) => row.id === speaker.id)).toBe(false)
    for (const id of [1, speaker.id]) {
      expect(() => users.reviewRegistration("Secretária", id, "Aprovado")).toThrow("permissão")
      expect(() => users.reviewRegistration("Secretária", id, "Recusado", "Motivo")).toThrow(
        "permissão",
      )
    }
    for (const actor of ["Administrador", "Aluno", "Professor", "Facilitador"] as Profile[]) {
      expect(() => users.listRegistrationRequests(actor)).toThrow("não autorizada")
      expect(() => users.reviewRegistration(actor, 4, "Aprovado")).toThrow("não autorizada")
    }
    expect(users.reviewRegistration("Secretária", 4, "Aprovado").status).toBe("Aprovado")
    expect(auth.loginWithIdentity("juliana@aluno.edu.br", "demo").profile).toBe("Aluno")
  })

  it("recusa exige motivo, persiste decisão e impede login", async () => {
    const auth = await import("../src/features/auth/services")
    const users = await import("../src/features/users/services")
    const data = await import("../src/mocks/legacyData")
    const request = auth.submitPublicRegistration(input)
    const before = data.readDemo()
    expect(() => users.reviewRegistration("Secretária", request.id, "Recusado", "   ")).toThrow(
      "motivo",
    )
    expect(data.readDemo()).toEqual(before)
    const updated = users.reviewRegistration(
      "Secretária",
      request.id,
      "Recusado",
      "  Dados incompletos  ",
    )
    expect(updated).toMatchObject({
      status: "Recusado",
      refusalReason: "Dados incompletos",
      reviewedBy: "Secretária",
    })
    expect(() => auth.loginWithIdentity(request.email, "demo")).toThrow("recusado")
    expect(() => auth.loginWithIdentity(request.cpf, "demo")).toThrow("recusado")
    expect(
      data.readDemo().mockEmailNotifications.find((row) => row.email === request.email)?.message,
    ).toContain("Dados incompletos")
    vi.resetModules()
    const restored = await import("../src/features/users/services")
    const restoredAuth = await import("../src/features/auth/services")
    expect(
      restored.listRegistrationRequests("Secretária").find((row) => row.id === request.id),
    ).toEqual(updated)
    expect(() => restoredAuth.loginWithIdentity(request.email, "demo")).toThrow("recusado")
  })

  it("filtra por nome sem acentos, e-mail, perfil e status", async () => {
    const { filterRegistrationRequests } = await import("../src/features/users/registrationReview")
    const users = await import("../src/features/users/services")
    const rows = users.listRegistrationRequests("Coordenador")
    expect(
      filterRegistrationRequests(rows, {
        query: "LIVIA",
        status: "Aprovado",
        profile: "Facilitador",
      }).map((row) => row.id),
    ).toEqual([2])
    expect(filterRegistrationRequests(rows, { query: "rafael@" }).map((row) => row.id)).toEqual([1])
    expect(filterRegistrationRequests(rows, { query: "LIVIA", status: "Pendente" })).toEqual([])
  })

  it("falha de armazenamento preserva estado e notificações", async () => {
    const users = await import("../src/features/users/services")
    const data = await import("../src/mocks/legacyData")
    const auth = await import("../src/features/auth/services")
    const before = data.readDemo()
    fail = true
    expect(() => users.reviewRegistration("Coordenador", 4, "Aprovado")).toThrow(
      "Falha no armazenamento",
    )
    expect(data.readDemo()).toEqual(before)
    expect(() => auth.loginWithIdentity("juliana@aluno.edu.br", "demo")).toThrow("em análise")
    fail = false
    expect(() => users.reviewRegistration("Coordenador", -1, "Aprovado")).toThrow("não encontrada")
    expect(data.readDemo()).toEqual(before)
    expect(users.reviewRegistration("Coordenador", 4, "Aprovado").status).toBe("Aprovado")
  })

  it("aprovação não ignora bloqueio administrativo", async () => {
    const users = await import("../src/features/users/services")
    const auth = await import("../src/features/auth/services")
    auth.setAccountBlocked("Administrador", "registration-4", true)
    users.reviewRegistration("Coordenador", 4, "Aprovado")
    expect(() => auth.loginWithIdentity("juliana@aluno.edu.br", "demo")).toThrow("bloqueada")
    auth.setAccountBlocked("Administrador", "registration-4", false)
    expect(auth.loginWithIdentity("juliana@aluno.edu.br", "demo").profile).toBe("Aluno")
  })
})
