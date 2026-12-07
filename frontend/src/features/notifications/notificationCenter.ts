import type { DashboardView, Profile, SessionUser, UserNotification } from "../../shared/types"

export type NotificationRecipient =
  { userId: string; role?: never } | { role: Profile; userId?: never }

export type NotificationInput = NotificationRecipient & {
  title: string
  message: string
  requestId?: number
  actionView?: DashboardView
  downloadTitle?: string
  downloadContent?: string
  downloadUrl?: string
  downloadFileName?: string
}

const profiles: readonly Profile[] = [
  "Aluno",
  "Professor",
  "Coordenador",
  "Secretária",
  "Facilitador",
  "Administrador",
]

/** Never infer an individual recipient from a display name. */
export function canReadNotification(row: UserNotification, user: SessionUser): boolean {
  if (!user.userId) return false
  if (row.userId !== undefined) return row.userId === user.userId
  if (row.user !== undefined) return false // legacy name-only records are ambiguous
  return row.role !== undefined && row.role === user.profile
}

export function notificationIsRead(row: UserNotification, user: SessionUser): boolean {
  return Boolean(user.userId && row.readBy?.includes(user.userId))
}

export function visibleNotifications(rows: UserNotification[], user: SessionUser) {
  return rows.filter((row) => canReadNotification(row, user))
}

export function unreadNotificationCount(rows: UserNotification[], user: SessionUser) {
  return visibleNotifications(rows, user).filter((row) => !notificationIsRead(row, user)).length
}

export function buildNotification(
  input: NotificationInput,
  id: number,
  createdAt = new Date().toISOString(),
): UserNotification {
  const userId = input.userId?.trim()
  const role = input.role
  if (
    (input.userId !== undefined && (!userId || role !== undefined)) ||
    (input.userId === undefined && (!role || !profiles.includes(role)))
  )
    throw Error("Informe exatamente um destinatário: ID de usuário ou perfil válido.")
  const title = input.title.trim()
  const message = input.message.trim()
  if (!title || !message) throw Error("Informe o título e a mensagem da notificação.")
  // Explicit fields prevent a caller from injecting a legacy name or read receipt.
  return {
    id,
    requestId: input.requestId ?? id,
    ...(userId ? { userId } : { role }),
    title,
    message,
    createdAt,
    readBy: [],
    actionView: input.actionView,
    downloadTitle: input.downloadTitle,
    downloadContent: input.downloadContent,
    downloadUrl: input.downloadUrl,
    downloadFileName: input.downloadFileName,
  }
}

/** Update only the current user's receipt; never mark a broadcast as read globally. */
export function markNotificationRows(
  rows: UserNotification[],
  user: SessionUser,
  id?: number,
): number {
  if (!user.userId) throw Error("Sessão sem identidade válida.")
  if (id !== undefined && !rows.some((row) => row.id === id && canReadNotification(row, user)))
    throw Error("Notificação não encontrada para este usuário.")
  let changed = 0
  for (const row of rows) {
    if (
      (id === undefined || row.id === id) &&
      canReadNotification(row, user) &&
      !notificationIsRead(row, user)
    ) {
      row.readBy = [...(row.readBy ?? []), user.userId]
      changed++
    }
  }
  return changed
}
