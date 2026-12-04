import { useState } from "react"
import { useDemoPreference } from "@/shared/lib/useDemoPreference"
import { saveDemoFile } from "@/mocks/storage/files"
import { DocumentArchiveHeader } from "../components/DocumentArchiveHeader"
import { DocumentArchiveSummary } from "../components/DocumentArchiveSummary"
import { DocumentModelDialog } from "../components/DocumentModelDialog"
import { DocumentModelsTable } from "../components/DocumentModelsTable"
import type {
  DocumentArchiveTab,
  DocumentModel,
  ModelDialogState,
  ModelDraft,
} from "../components/documentArchiveTypes"

const initialModels: DocumentModel[] = [
  { id: 1, name: "Declaração padrão", type: "Declaração", version: "v1", status: "Ativo" },
  { id: 2, name: "Certificado padrão", type: "Certificado", version: "v2", status: "Ativo" },
  { id: 3, name: "Declaração de participação", type: "Declaração", version: "v1", status: "Ativo" },
]

export function DocumentArchivePage() {
  const [activeTab, setActiveTab] = useState<DocumentArchiveTab>("models")
  const [models, setModels] = useDemoPreference("archive-document-models", initialModels)
  const [modelDialog, setModelDialog] = useState<ModelDialogState>(null)

  async function saveModel(draft: ModelDraft) {
    if (!modelDialog || modelDialog.mode === "view") return
    const baseFileId = draft.baseFile
      ? await saveDemoFile(draft.baseFile)
      : modelDialog.model?.baseFileId
    const updatedModel: DocumentModel = {
      name: draft.name,
      type: draft.type,
      baseFileName: draft.baseFile?.name ?? modelDialog.model?.baseFileName,
      baseFileId,
      header: draft.header,
      footer: draft.footer,
      id:
        modelDialog.mode === "edit" && modelDialog.model
          ? modelDialog.model.id
          : Math.max(0, ...models.map((model) => model.id)) + 1,
      version: modelDialog.mode === "edit" && modelDialog.model ? modelDialog.model.version : "v1",
      status: modelDialog.model?.status ?? "Ativo",
    }

    setModels((current) =>
      modelDialog.mode === "edit"
        ? current.map((model) => (model.id === updatedModel.id ? updatedModel : model))
        : [updatedModel, ...current],
    )
    setModelDialog(null)
  }

  return (
    <div className="mx-auto max-w-7xl">
      <DocumentArchiveHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewModel={() => setModelDialog({ mode: "new" })}
      />
      <DocumentArchiveSummary modelCount={models.length} issuedDocumentCount={15} />
      {activeTab === "models" && (
        <DocumentModelsTable
          models={models}
          onView={(model) => setModelDialog({ mode: "view", model })}
          onEdit={(model) => setModelDialog({ mode: "edit", model })}
        />
      )}
      {modelDialog && (
        <DocumentModelDialog
          key={`${modelDialog.mode}-${modelDialog.model?.id ?? "new"}`}
          dialog={modelDialog}
          onClose={() => setModelDialog(null)}
          onSave={saveModel}
        />
      )}
    </div>
  )
}
