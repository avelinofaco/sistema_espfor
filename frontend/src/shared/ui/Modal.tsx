import { useEffect, useId, useRef, type ReactNode } from "react"
import { Button } from "./Button"
export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const returnFocus = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      returnFocus.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog.showModal()
    }
    if (!open && dialog.open) {
      dialog.close()
      returnFocus.current?.focus()
    }
    return () => {
      if (dialog.open) {
        dialog.close()
        returnFocus.current?.focus()
      }
    }
  }, [open])
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto w-[min(92vw,40rem)] max-h-[90dvh] overflow-auto rounded-2xl bg-white p-5 text-ink shadow-xl backdrop:bg-ink/60"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-xl font-bold">
          {title}
        </h2>
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      </div>
      {children}
    </dialog>
  )
}
