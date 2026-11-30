import { describe, expect, it } from "vitest"
import { createStore } from "../src/mocks/storage/store"
function fixture() {
  const data = new Map<string, string>()
  let fail = false
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (fail) throw Error("storage unavailable")
      data.set(key, value)
    },
    removeItem: (key: string) => {
      data.delete(key)
    },
  }
  return {
    make: () =>
      createStore({
        key: "demo",
        seed: { courses: [] as { id: string }[], enrollments: [] as { courseId: string }[] },
        storage,
      }),
    setFail: (value: boolean) => {
      fail = value
    },
  }
}
describe("central demo store", () => {
  it("persiste várias coleções em uma transação", () => {
    const f = fixture(),
      repo = f.make()
    repo.transaction((d) => {
      d.courses.push({ id: "1" })
      d.enrollments.push({ courseId: "1" })
    })
    expect(f.make().read()).toEqual({ courses: [{ id: "1" }], enrollments: [{ courseId: "1" }] })
  })
  it("falha de armazenamento não publica estado", () => {
    const f = fixture(),
      repo = f.make()
    f.setFail(true)
    expect(() => repo.transaction((d) => d.courses.push({ id: "1" }))).toThrow()
    expect(repo.read().courses).toEqual([])
  })
  it("erro da transação não grava", () => {
    const f = fixture(),
      repo = f.make()
    expect(() =>
      repo.transaction((d) => {
        d.courses.push({ id: "1" })
        throw Error("erro")
      }),
    ).toThrow()
    expect(repo.read().courses).toEqual([])
  })
  it("reset retorna às fixtures e cópias são isoladas", () => {
    const f = fixture(),
      repo = f.make()
    repo.transaction((d) => d.courses.push({ id: "1" }))
    repo.read().courses.length = 0
    expect(repo.read().courses).toHaveLength(1)
    repo.reset()
    expect(f.make().read().courses).toEqual([])
  })
})
