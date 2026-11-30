import { Input } from "./Input"
export function FilePicker({
  label,
  accept,
  onFile,
  error,
}: {
  label: string
  accept?: string
  onFile: (file: File | null) => void
  error?: string
}) {
  return (
    <Input
      type="file"
      label={label}
      accept={accept}
      error={error}
      onChange={(event) => onFile(event.target.files?.[0] ?? null)}
    />
  )
}
