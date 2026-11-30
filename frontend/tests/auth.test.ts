import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { dashboardPath } from "../src/app/router/permissions"
import { restoreSession, saveSession, sessionKey } from "../src/features/auth/sessionStorage"

function memoryStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
    removeItem: (key: string) => {
      data.delete(key)
    },
  }
}
let storage: ReturnType<typeof memoryStorage>
beforeEach(() => {
  storage = memoryStorage()
  vi.resetModules()
  vi.stubGlobal("localStorage", storage)
})
afterEach(() => vi.unstubAllGlobals())

describe("AUTH-01: identidade e sessão mock", () => {
  it.each([
    ["aluno", "aluno"],
    ["professor", "professor"],
    ["coordenador", "coordenador"],
    ["secretaria", "secretaria"],
    ["administrador", "administrador"],
    ["palestrante", "palestrante"],
  ])("autentica %s pelo cadastro e direciona ao perfil correto", async (account, slug) => {
    const { loginWithIdentity } = await import("../src/features/auth/services")
    const user = loginWithIdentity(` ${account.toUpperCase()}@ESPFOR.DEMO `, "123456")
    expect(dashboardPath(user.profile)).toBe(`/app/${slug}/overview`)
    expect(user.userId).toBe(`demo-${account}`)
  })
  it("rejeita desconhecidos, nome avulso e senha em branco", async () => {
    const { loginWithIdentity } = await import("../src/features/auth/services")
    expect(() => loginWithIdentity("admin@unknown.test", "123")).toThrow("Conta não encontrada")
    expect(() => loginWithIdentity("Coordenador", "123")).toThrow("Conta não encontrada")
    expect(() => loginWithIdentity("aluno@espfor.demo", "   ")).toThrow("senha não vazia")
  })
  it("aceita CPF cadastrado formatado e sem máscara", async () => {
    const { loginWithIdentity } = await import("../src/features/auth/services")
    const user = loginWithIdentity("345.678.901-23", "123")
    expect(user.userId).toBe("registration-2")
    expect(loginWithIdentity("34567890123", "123")).toEqual(user)
  })
  it("consulta aprovação e recusa no mesmo repositório de cadastros", async () => {
    const { loginWithIdentity } = await import("../src/features/auth/services")
    const { transactDemo } = await import("../src/mocks/legacyData")
    expect(() => loginWithIdentity("juliana@aluno.edu.br", "123")).toThrow("em análise")
    transactDemo((d) => {
      d.mockRegistrationRequests.find((r) => r.id === 4)!.status = "Recusado"
    })
    expect(() => loginWithIdentity("juliana@aluno.edu.br", "123")).toThrow("recusado")
    transactDemo((d) => {
      d.mockRegistrationRequests.find((r) => r.id === 4)!.status = "Aprovado"
    })
    expect(loginWithIdentity("juliana@aluno.edu.br", "123").profile).toBe("Aluno")
  })
  it("rejeita conta suspensa na gestão institucional existente", async () => {
    const { loginWithIdentity } = await import("../src/features/auth/services")
    const { initialManagers, managersKey } = await import("../src/features/auth/identity")
    storage.setItem(
      managersKey,
      JSON.stringify(
        initialManagers.map((item) => (item.id === 1 ? { ...item, status: "Suspensa" } : item)),
      ),
    )
    expect(() => loginWithIdentity(initialManagers[0].email, "123")).toThrow("bloqueada")
  })
  it("restaura por ID e invalida sessão bloqueada, sem confiar no perfil armazenado", async () => {
    const { loginWithIdentity, resolveSessionUser, setAccountBlocked } =
      await import("../src/features/auth/services")
    const session = memoryStorage()
    const user = loginWithIdentity("aluno@espfor.demo", "123")
    saveSession(session, user)
    expect(JSON.parse(session.getItem(sessionKey)!)).toEqual({ userId: user.userId })
    session.setItem(sessionKey, JSON.stringify({ ...user, profile: "Administrador" }))
    expect(restoreSession(session, resolveSessionUser)?.profile).toBe("Aluno")
    expect(() => setAccountBlocked("Aluno", user.userId!, true)).toThrow("não autorizada")
    setAccountBlocked("Administrador", user.userId!, true)
    expect(() => loginWithIdentity("aluno@espfor.demo", "123")).toThrow("bloqueada")
    expect(restoreSession(session, resolveSessionUser)).toBeNull()
    expect(session.getItem(sessionKey)).toBeNull()
    setAccountBlocked("Administrador", user.userId!, false)
    saveSession(session, loginWithIdentity("aluno@espfor.demo", "123"))
    saveSession(session, null)
    expect(restoreSession(session, resolveSessionUser)).toBeNull()
  })
})
