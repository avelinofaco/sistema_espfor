// Compatibility reads for existing screens. New features must use services.
import * as fixtures from "./fixtures/legacy"
import { createStore, clone } from "./storage/store"
export * from "./fixtures/legacy"
const collections = {
  auxiliaryItems: fixtures.auxiliaryItems,
  institutionalSettings: fixtures.institutionalSettings,
  courseData: fixtures.courseData,
  projectData: fixtures.projectData,
  mockRegistrationRequests: fixtures.mockRegistrationRequests,
  mockEnrollmentPeriods: fixtures.mockEnrollmentPeriods,
  mockEnrollmentRequests: fixtures.mockEnrollmentRequests,
  systemState: fixtures.systemState,
  mockUserNotifications: fixtures.mockUserNotifications,
  mockEmailNotifications: fixtures.mockEmailNotifications,
  mockLectures: fixtures.mockLectures,
  mockLectureMaterials: fixtures.mockLectureMaterials,
  mockUploadedDocuments: fixtures.mockUploadedDocuments,
  mockDocumentRequests: fixtures.mockDocumentRequests,
  mockDocumentArchive: fixtures.mockDocumentArchive,
  mockMaterials: fixtures.mockMaterials,
  studentData: fixtures.studentData,
  mockClassRosters: fixtures.mockClassRosters,
  classData: fixtures.classData,
  mockAssessmentTypes: fixtures.mockAssessmentTypes,
  mockGradesByStudent: fixtures.mockGradesByStudent,
  mockAuditLogs: fixtures.mockAuditLogs,
}
export type DemoCollections = typeof collections
export const demoStateKey = "espfor.demo.v1.collections"
const seed = clone(collections)
// Migrate data persisted by the previous BASE delivery without erasing existing courses/projects.
const migrated = clone(seed)
for (const [key, legacyKey] of [
  ["courseData", "espfor.demo.v1.courses"],
  ["projectData", "espfor.demo.v1.projects"],
] as const) {
  try {
    const raw = localStorage.getItem(legacyKey)
    if (!raw) continue
    const parsed = JSON.parse(raw)
    if (
      parsed.version === 1 &&
      Array.isArray(parsed.rows) &&
      parsed.rows.every((row: { id?: unknown }) => typeof row.id === "string")
    ) {
      if (key === "courseData")
        migrated.courseData = parsed.rows.map((row: (typeof seed.courseData)[number]) => ({
          ...row,
          hours:
            typeof row.hours === "number" ? row.hours : Number(String(row.hours).replace("h", "")),
        }))
      else migrated.projectData = parsed.rows
    }
  } catch {
    /* retain fixtures if old demo data is invalid */
  }
}

function isCollections(value: unknown): value is DemoCollections {
  if (!value || typeof value !== "object") return false
  const candidate = value as Record<string, unknown>
  return Object.entries(seed).every(([key, initial]) =>
    Array.isArray(initial)
      ? Array.isArray(candidate[key])
      : candidate[key] !== null &&
        typeof candidate[key] === "object" &&
        !Array.isArray(candidate[key]),
  )
}
const store = createStore({
  key: demoStateKey,
  seed: migrated,
  storage: {
    getItem(key) {
      const raw = localStorage.getItem(key)
      if (!raw) return raw
      try {
        const stored = JSON.parse(raw)
        if (
          stored.version === 1 &&
          stored.data &&
          typeof stored.data === "object" &&
          (!("auxiliaryItems" in stored.data) ||
            !("institutionalSettings" in stored.data))
        ) {
          if (!("auxiliaryItems" in stored.data))
            stored.data.auxiliaryItems = clone(seed.auxiliaryItems)
          if (!("institutionalSettings" in stored.data))
            stored.data.institutionalSettings = clone(seed.institutionalSettings)
          return JSON.stringify(stored)
        }
      } catch {
        /* o armazenamento tratará dados inválidos */
      }
      return raw
    },
    setItem: (key, value) => localStorage.setItem(key, value),
    removeItem: (key) => localStorage.removeItem(key),
  },
  validate: isCollections,
})
function synchronize() {
  const next = store.read()
  for (const key of Object.keys(collections) as (keyof DemoCollections)[]) {
    const target = collections[key]
    const value = next[key]
    if (Array.isArray(target) && Array.isArray(value)) {
      // Preserve the original array identity for legacy readers.
      ;(target as unknown[]).splice(0, target.length, ...value)
    } else {
      const record = target as unknown as Record<string, unknown>
      for (const field of Object.keys(record)) delete record[field]
      Object.assign(record, value)
    }
  }
}
synchronize()
let revision = 0
store.subscribe(() => {
  synchronize()
  revision++
})
export const subscribeDemo = store.subscribe
export const getDemoRevision = () => revision
export function readDemo() {
  return store.read()
}
export function transactDemo<R>(fn: (draft: DemoCollections) => R): R {
  return store.transaction(fn)
}
export function resetDemoCollections() {
  store.reset()
}
