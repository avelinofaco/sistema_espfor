import { useEffect, useState } from "react"
import { getDemoFile } from "@/mocks/storage/files"

type PreviewFile = {
  url: string
  name: string
  type: string
}

export function DocumentModelPreview({ file, fileId }: { file?: File; fileId?: string }) {
  const [preview, setPreview] = useState<PreviewFile | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    let objectUrl: string | undefined
    setPreview(null)
    setError("")

    async function loadPreview() {
      const source = file ?? (fileId ? await getDemoFile(fileId) : undefined)
      if (!active) return
      if (!source && fileId) {
        setError("O arquivo deste modelo não foi encontrado.")
        return
      }
      if (!source) return
      const isPdf = source.type === "application/pdf" || source.name.toLowerCase().endsWith(".pdf")
      if (isPdf) {
        const header = new TextDecoder().decode(await source.slice(0, 1024).arrayBuffer())
        if (!active) return
        if (!header.includes("%PDF-")) {
          setError("O arquivo selecionado não parece ser um PDF válido.")
          return
        }
        objectUrl = URL.createObjectURL(new Blob([source], { type: "application/pdf" }))
        setPreview({ url: objectUrl, name: source.name, type: "application/pdf" })
      } else {
        objectUrl = URL.createObjectURL(source)
        setPreview({ url: objectUrl, name: source.name, type: source.type })
      }
    }

    void loadPreview().catch((cause) => {
      if (active)
        setError(cause instanceof Error ? cause.message : "Não foi possível ler o arquivo.")
    })

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [file, fileId])

  const extension = preview?.name.split(".").pop()?.toLowerCase()
  const isPdf = preview?.type === "application/pdf" || extension === "pdf"
  const isImage =
    preview?.type.startsWith("image/") ||
    (extension !== undefined && ["png", "jpg", "jpeg", "webp"].includes(extension))

  return (
    <div
      aria-label="Prévia do arquivo"
      className="flex w-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50"
      style={{ height: "7rem", padding: "0.5rem" }}
    >
      {error ? (
        <p role="alert" className="text-xs text-red-800">
          {error}
        </p>
      ) : preview ? (
        isPdf ? (
          <iframe
            title={`Prévia de ${preview.name}`}
            src={preview.url}
            className="w-full rounded"
            style={{ height: "6rem" }}
          />
        ) : isImage ? (
          <img
            src={preview.url}
            alt={`Prévia de ${preview.name}`}
            className="max-w-full object-contain"
            style={{ maxHeight: "6rem" }}
          />
        ) : (
          <div className="text-center">
            <p className="max-w-full truncate text-xs font-bold">{preview.name}</p>
            <p className="mt-1 text-xs text-muted">
              A prévia deste formato não está disponível no navegador.
            </p>
          </div>
        )
      ) : null}
    </div>
  )
}
