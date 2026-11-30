import { transactDemo, readDemo, type DemoCollections } from "./legacyData"
import { clone } from "./storage/store"
type ArrayKey = {
  [K in keyof DemoCollections]: DemoCollections[K] extends unknown[] ? K : never
}[keyof DemoCollections]
type Item<K extends ArrayKey> = DemoCollections[K] extends (infer T)[] ? T : never
// Legacy commands are synchronous compatibility adapters. New pages use the async repositories.
export function insertDemo<K extends ArrayKey>(key: K, ...items: Item<K>[]) {
  return transactDemo((draft) => {
    ;(draft[key] as Item<K>[]).unshift(...clone(items))
  })
}
export function replaceDemo<K extends ArrayKey>(key: K, rows: Item<K>[]) {
  return transactDemo((draft) => {
    ;(draft[key] as Item<K>[]).splice(0, draft[key].length, ...clone(rows))
  })
}
export function removeDemo<K extends ArrayKey>(key: K, index: number, count = 1) {
  return transactDemo((draft) => {
    ;(draft[key] as Item<K>[]).splice(index, count)
  })
}
export function updateDemo<K extends ArrayKey>(
  key: K,
  predicate: (row: Item<K>) => boolean,
  changes: Partial<Item<K>>,
) {
  return transactDemo((draft) => {
    const rows = draft[key] as Item<K>[]
    const index = rows.findIndex(predicate)
    if (index < 0) throw Error("Registro não encontrado.")
    rows[index] = Object.assign({}, rows[index], clone(changes)) as Item<K>
  })
}
export function writeDemo<K extends keyof DemoCollections>(
  key: K,
  field: keyof DemoCollections[K],
  value: unknown,
) {
  return transactDemo((draft) => {
    ;(draft[key] as Record<PropertyKey, unknown>)[field] = clone(value)
  })
}
export function nextCertificateRegistration() {
  return transactDemo((draft) => ++draft.systemState.lastCertificateRegistration)
}
export function nextDemoId(): number {
  // Numeric legacy IDs remain stable. Random safe integer avoids time-based collisions.
  const values = new Uint32Array(2)
  crypto.getRandomValues(values)
  const id = values[0] * 1048576 + (values[1] & 0xfffff)
  const used = Object.values(readDemo()).some(
    (rows) =>
      Array.isArray(rows) &&
      rows.some((row) => row && typeof row === "object" && "id" in row && row.id === id),
  )
  return used || id === 0 ? nextDemoId() : id
}

export function saveRoster(classId: number, roster: DemoCollections["mockClassRosters"][number]) {
  transactDemo((draft) => {
    const row = draft.classData.find((item) => item.id === classId)
    if (!row) throw Error("Turma inexistente")
    if (roster.length > (row.capacity ?? row.students)) throw Error("Limite de vagas atingido")
    if (new Set(roster.map((item) => item[1])).size !== roster.length)
      throw Error("Aluno duplicado")
    draft.mockClassRosters[classId] = clone(roster)
    row.students = roster.length
  })
}
