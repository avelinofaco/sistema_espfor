import { useEffect, useState } from "react"
import { getDemoFile, downloadDemoFile } from "@/mocks/storage/files"
import { Button } from "@/shared/ui/Button"
export function DemoFilePreview({ fileId, name }: { fileId?: string; name: string }) {
  const [url, setUrl] = useState<string>()
  const [type, setType] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let alive = true
    let objectUrl: string | undefined
    setUrl(undefined)
    setError("")
    if (fileId)
      void getDemoFile(fileId)
        .then((file) => {
          if (!alive) return
          if (!file) {
            setError("Arquivo não encontrado nesta instalação.")
            return
          }
          objectUrl = URL.createObjectURL(file)
          setType(file.type)
          setUrl(objectUrl)
        })
        .catch((e) => {
          if (alive) setError(String(e))
        })
    return () => {
      alive = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [fileId])
  return (
    <div className="w-full min-w-0 space-y-3">
      <p className="break-all text-sm font-bold">{name}</p>
      {!fileId ? (
        <p className="text-sm text-muted">
          Arquivo ilustrativo da fixture; nenhum conteúdo real foi anexado.
        </p>
      ) : error ? (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      ) : !url ? (
        <p role="status">Carregando arquivo…</p>
      ) : (
        <>
          {type === "application/pdf" ? (
            <iframe
              sandbox=""
              title={`Prévia de ${name}`}
              src={url}
              className="h-96 w-full rounded-xl"
            />
          ) : ["image/png", "image/jpeg", "image/webp"].includes(type) ? (
            <img alt={name} src={url} className="mx-auto max-h-96 object-contain" />
          ) : (
            <p className="text-sm">Prévia não disponível para este formato.</p>
          )}
          <Button
            busy={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await downloadDemoFile(fileId, name)
              } catch (e) {
                setError(String(e))
              } finally {
                setBusy(false)
              }
            }}
          >
            Baixar arquivo original
          </Button>
        </>
      )}
    </div>
  )
}
