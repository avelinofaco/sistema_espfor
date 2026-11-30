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
import {
  authenticateIdentity,
  buildAccounts,
  initialManagers,
  resolveIdentity,
} from "../src/features/auth/identity.ts"

import { restoreSession, saveSession, sessionKey } from "../src/features/auth/sessionStorage.ts"

const authFixture = {
  id: 42,
  name: "Pessoa Teste",
  email: "admin-palavra@example.test",
  cpf: "12345678901",
  profession: "Teste",
  profile: "Aluno",
  unit: "Teste",
  role: "Aluno",
  status: "Aprovado",
}

test("AUTH-01: seis identidades demo usam o perfil cadastrado", () => {
  const accounts = buildAccounts([], initialManagers)

  for (const slug of [
    "aluno",
    "professor",
    "coordenador",
    "secretaria",
    "administrador",
    "palestrante",
  ]) {
    const user = authenticateIdentity(accounts, ` ${slug.toUpperCase()}@ESPFOR.DEMO `, "123")

    assert.equal(dashboardPath(user.profile), `/app/${slug}/overview`)
  }

  assert.equal(
    authenticateIdentity(accounts, "facilitador@espfor.demo", "123").userId,
    "demo-palestrante",
  )
})

test("AUTH-01: CPF com máscara e perfil não inferido pelo e-mail", () => {
  const accounts = buildAccounts([authFixture], [])

  assert.equal(authenticateIdentity(accounts, "123.456.789-01", "123").profile, "Aluno")

  assert.equal(authenticateIdentity(accounts, authFixture.email, "123").profile, "Aluno")
})

test("AUTH-01: desconhecido, identificador vazio e senha em branco não entram", () => {
  const accounts = buildAccounts([], [])

  assert.throws(
    () => authenticateIdentity(accounts, "admin@unknown.test", "123"),
    /Conta não encontrada/,
  )

  assert.throws(() => authenticateIdentity(accounts, "", "123"), /Informe/)

  assert.throws(() => authenticateIdentity(accounts, "aluno@espfor.demo", "  "), /senha não vazia/)
})

test("AUTH-01: status pendente, recusado e bloqueado impedem acesso", () => {
  for (const [status, expected] of [
    ["Pendente", /em análise/],
    ["Recusado", /recusado/],
  ]) {
    assert.throws(
      () =>
        authenticateIdentity(
          buildAccounts([{ ...authFixture, status }], []),
          authFixture.email,
          "123",
        ),
      expected,
    )
  }

  assert.throws(
    () =>
      authenticateIdentity(
        buildAccounts([authFixture], [], ["registration-42"]),
        authFixture.email,
        "123",
      ),
    /bloqueada/,
  )

  assert.throws(
    () =>
      authenticateIdentity(
        buildAccounts([], [{ ...initialManagers[0], status: "Suspensa" }]),
        initialManagers[0].email,
        "123",
      ),
    /bloqueada/,
  )
})

test("AUTH-01: identificador duplicado não libera acesso ambíguo", () => {
  const accounts = buildAccounts([authFixture, { ...authFixture, id: 43 }], [])

  assert.throws(() => authenticateIdentity(accounts, authFixture.email, "123"), /duplicada/)
})

test("AUTH-01: sessão usa ID, revalida autorização e logout limpa", () => {
  const data = new Map()

  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  }

  let accounts = buildAccounts([authFixture], [])

  const resolve = (id) => resolveIdentity(accounts, id)

  const user = authenticateIdentity(accounts, authFixture.email, "123")

  saveSession(storage, user)

  assert.deepEqual(JSON.parse(storage.getItem(sessionKey)), { userId: user.userId })

  storage.setItem(
    sessionKey,
    JSON.stringify({
      ...user,
      profile: "Administrador",
    }),
  )

  assert.equal(restoreSession(storage, resolve).profile, "Aluno")

  accounts = buildAccounts([authFixture], [], [user.userId])

  assert.equal(restoreSession(storage, resolve), null)

  assert.equal(storage.getItem(sessionKey), null)

  accounts = buildAccounts([authFixture], [])

  saveSession(storage, user)
  saveSession(storage, null)

  assert.equal(restoreSession(storage, resolve), null)

  storage.setItem(sessionKey, "{invalid")

  assert.equal(restoreSession(storage, resolve), null)
})
