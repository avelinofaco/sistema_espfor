import test from "node:test"
import assert from "node:assert/strict"
import { createMockRepository } from "../src/mocks/repositories/repository.ts"
import { canView, canManage, dashboardPath } from "../src/app/router/permissions.ts"
function fixture() {
  const data = new Map()
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  }
  let mode = "normal"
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
    setMode: (value) => {
      mode = value
    },
  }
}
test("persistência após recriação e homônimos", async () => {
  const f = fixture()
  await f.make().create({ id: "2", title: "Curso" })
  assert.equal((await f.make().list()).length, 2)
  assert.equal((await f.make().get("2")).id, "2")
})
test("falha simulada não altera estado", async () => {
  const f = fixture(),
    repo = f.make()
  f.setMode("error")
  await assert.rejects(repo.create({ id: "2", title: "Curso" }))
  f.setMode("normal")
  assert.equal((await repo.list()).length, 1)
})
test("vazio não elimina registros", async () => {
  const f = fixture(),
    repo = f.make()
  f.setMode("empty")
  assert.deepEqual(await repo.list(), [])
  f.setMode("normal")
  assert.equal((await repo.list()).length, 1)
})
test("cópias não alteram estado", async () => {
  const f = fixture(),
    repo = f.make()
  const rows = await repo.list()
  rows[0].title = "alterado"
  assert.equal((await repo.get("1")).title, "Curso")
})
test("atualização mantém identidade", async () => {
  const f = fixture(),
    repo = f.make()
  await repo.update("1", { id: "1", title: "Atualizado" })
  assert.equal((await f.make().get("1")).title, "Atualizado")
  await assert.rejects(repo.update("1", { id: "2", title: "inválido" }))
})
test("permissões básicas", () => {
  assert.equal(canView("Aluno", "system"), false)
  assert.equal(canView("Secretária", "projects"), true)
  assert.equal(canManage("Secretária", "projects"), false)
  assert.equal(dashboardPath("Facilitador"), "/app/palestrante/overview")
})

import { createStore } from "../src/mocks/storage/store.ts"
import { can, requireAction } from "../src/app/router/permissions.ts"
function stateFixture() {
  const data = new Map()
  let fail = false
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      if (fail) throw Error("storage unavailable")
      data.set(key, value)
    },
    removeItem: (key) => data.delete(key),
  }
  return {
    make: () => createStore({ key: "demo", seed: { courses: [], enrollments: [] }, storage }),
    setFail: (value) => {
      fail = value
    },
  }
}
test("transação armazena múltiplas coleções e mantém após recarregar", () => {
  const f = stateFixture(),
    repo = f.make()
  repo.transaction((d) => {
    d.courses.push({ id: "1" })
    d.enrollments.push({ courseId: "1" })
  })
  assert.deepEqual(f.make().read(), { courses: [{ id: "1" }], enrollments: [{ courseId: "1" }] })
})
test("falha de armazenamento não publica estado", () => {
  const f = stateFixture(),
    repo = f.make()
  f.setFail(true)
  assert.throws(() => repo.transaction((d) => d.courses.push({ id: "1" })))
  assert.deepEqual(repo.read().courses, [])
})
test("erro dentro de transação desfaz todas as alterações", () => {
  const f = stateFixture(),
    repo = f.make()
  assert.throws(() =>
    repo.transaction((d) => {
      d.courses.push({ id: "1" })
      throw Error("erro")
    }),
  )
  assert.deepEqual(repo.read().courses, [])
})
test("reset volta às fixtures e cópias não alteram estado", () => {
  const f = stateFixture(),
    repo = f.make()
  repo.transaction((d) => d.courses.push({ id: "1" }))
  repo.read().courses.length = 0
  assert.equal(repo.read().courses.length, 1)
  repo.reset()
  assert.deepEqual(f.make().read().courses, [])
})
test("ações de escrita distintas de visualização", () => {
  assert.equal(can("class.write", "Secretária"), false)
  assert.equal(can("attendance.write", "Professor"), true)
  assert.equal(can("document.issue", "Coordenador"), false)
  assert.throws(() => requireAction("user.manage", "Aluno"))
})
