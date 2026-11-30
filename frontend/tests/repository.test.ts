import { describe, expect, it } from "vitest"
import { createMockRepository, type MockMode } from "../src/mocks/repositories/repository"
function fixture() {
  const data = new Map<string, string>()
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
    removeItem: (key: string) => {
      data.delete(key)
    },
  }
  let mode: MockMode = "normal"
  const make = () =>
    createMockRepository({
      key: "courses",
      seed: [{ id: "1", title: "Curso" }],
      storage,
      mode: () => mode,
      latency: 0,
    })
  return {
    make,
    setMode: (value: MockMode) => {
      mode = value
    },
  }
}
describe("mock repository", () => {
  it("persiste após recriar adaptador e distingue homônimos", async () => {
    const f = fixture()
    await f.make().create({ id: "2", title: "Curso" })
    expect(await f.make().list()).toHaveLength(2)
    expect(await f.make().get("2")).toEqual({ id: "2", title: "Curso" })
  })
  it("falha não grava", async () => {
    const f = fixture()
    const repo = f.make()
    f.setMode("error")
    await expect(repo.create({ id: "2", title: "Novo" })).rejects.toThrow()
    f.setMode("normal")
    expect(await repo.list()).toHaveLength(1)
  })
  it("vazio não elimina fixture", async () => {
    const f = fixture()
    const repo = f.make()
    f.setMode("empty")
    expect(await repo.list()).toEqual([])
    f.setMode("normal")
    expect(await repo.list()).toHaveLength(1)
  })
  it("não expõe referências mutáveis", async () => {
    const f = fixture()
    const repo = f.make()
    const rows = await repo.list()
    rows[0].title = "alterado"
    expect((await repo.get("1"))?.title).toBe("Curso")
  })
})
