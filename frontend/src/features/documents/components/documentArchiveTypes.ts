export type DocumentArchiveTab = "models" | "issued"

export type DocumentModel = {
  id: number
  name: string
  type: "Declaração" | "Certificado"
  version: string
  status: "Ativo" | "Inativo"
  baseFileName?: string
  baseFileId?: string
  header?: string
  footer?: string
}

export type ModelDraft = {
  name: string
  type: DocumentModel["type"]
  baseFile?: File
  header: string
  footer: string
}

export type ModelDialogState = {
  mode: "new" | "edit" | "view"
  model?: DocumentModel
} | null
