import type { FormEvent } from "react"
import { ModalFrame } from "@/shared/ui/ModalFrame"
import { LectureDraftForm } from "./LectureDraftForm"

export function LectureDraftDialog({
  speakerOptions,
  onClose,
  onSubmit,
}: {
  speakerOptions: string[]
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <ModalFrame label="Nova palestra" onClose={onClose}>
      <LectureDraftForm
        title="Salvar rascunho"
        speakerOptions={speakerOptions}
        onClose={onClose}
        onCancel={onClose}
        onSubmit={onSubmit}
      />
    </ModalFrame>
  )
}
