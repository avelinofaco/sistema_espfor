const database = "espfor-demo-files-v1"
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(database, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("files"))
        request.result.createObjectStore("files")
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction("files", mode)
      const request = action(transaction.objectStore("files"))
      let result: T
      request.onsuccess = () => {
        result = request.result
      }
      transaction.oncomplete = () => resolve(result)
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error ?? new Error("Operação cancelada"))
    })
  } finally {
    db.close()
  }
}
export async function saveDemoFile(file: File) {
  if (!file.size) throw Error("Selecione um arquivo válido.")
  if (file.size > 10 * 1024 * 1024)
    throw Error("Arquivo acima de 10 MB (limite provisório da demonstração).")
  const id = crypto.randomUUID()
  await run("readwrite", (store) => store.put(file, id))
  return id
}
export async function getDemoFile(id: string): Promise<File | undefined> {
  return run("readonly", (store) => store.get(id))
}
export async function removeDemoFile(id: string) {
  await run("readwrite", (store) => store.delete(id))
}
export async function downloadDemoFile(id: string | undefined, name: string) {
  if (!id)
    throw Error(
      "O protótipo contém apenas o nome deste arquivo fictício, sem conteúdo para download.",
    )
  const file = await getDemoFile(id)
  if (!file) throw Error("Arquivo local não encontrado.")
  const url = URL.createObjectURL(file)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = name
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
