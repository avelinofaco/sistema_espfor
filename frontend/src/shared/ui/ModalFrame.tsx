import { useLayoutEffect, useRef, type ReactNode } from "react"
export function ModalFrame({
  label,
  onClose,
  children,
  closeOnBackdrop = false,
}: {
  label: string
  onClose: () => void
  children: ReactNode
  closeOnBackdrop?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
      if (previous?.isConnected) previous.focus()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClick={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) onClose()
      }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto max-h-[100dvh] w-[calc(100%-1rem)] max-w-none overflow-auto bg-transparent p-0 backdrop:bg-ink/70 backdrop:backdrop-blur-sm sm:w-[calc(100%-2rem)]"
    >
      <div
        className="flex min-w-0 justify-center p-1 sm:p-3"
        onClick={(event) => {
          if (closeOnBackdrop && event.target === event.currentTarget) onClose()
        }}
      >
        {children}
      </div>
    </dialog>
  )
}
