import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

beforeEach(() => {
  const values = new Map<string, string>()
  vi.resetModules()
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe("ADM-01: contas e acessos", () => {
  it("cria conta institucional no mesmo cadastro usado pelo login e rejeita e-mail duplicado", async () => {
    const { createInstitutionalAccount } = await import("../src/features/users/services")
    const { loginWithIdentity } = await import("../src/features/auth/services")
    const input = {
      name: " Maria Silva ",
      email: " MARIA@example.test ",
      profile: "Secretária" as const,
    }
    createInstitutionalAccount("Administrador", input)
    expect(loginWithIdentity("maria@example.test", "123")).toMatchObject({
      name: "Maria Silva",
      profile: "Secretária",
    })
    expect(() => createInstitutionalAccount("Administrador", input)).toThrow("já está cadastrado")
    expect(() => createInstitutionalAccount("Professor", input)).toThrow("não autorizada")
    vi.resetModules()
    const restored = await import("../src/features/auth/services")
    expect(restored.loginWithIdentity("maria@example.test", "123").profile).toBe("Secretária")
  })
  it("bloqueia e reativa login, inclusive contas institucionais suspensas anteriormente", async () => {
    const users = await import("../src/features/users/services")
    const auth = await import("../src/features/auth/services")
    users.changeAccountAccess("Administrador", "demo-aluno", true)
    expect(() => auth.loginWithIdentity("aluno@espfor.demo", "123")).toThrow("bloqueada")
    users.changeAccountAccess("Administrador", "demo-aluno", false)
    expect(auth.loginWithIdentity("aluno@espfor.demo", "123").profile).toBe("Aluno")
    const identity = await import("../src/features/auth/identity")
    localStorage.setItem(
      identity.managersKey,
      JSON.stringify(
        identity.initialManagers.map((item) =>
          item.id === 1 ? { ...item, status: "Suspensa" } : item,
        ),
      ),
    )
    users.changeAccountAccess("Administrador", "institutional-1", false)
    expect(auth.loginWithIdentity(identity.initialManagers[0].email, "123").profile).toBe(
      "Coordenador",
    )
  })
})
