import { nextDemoId } from "@/mocks/commands"
import { readDemo, transactDemo, type DemoCollections } from "@/mocks/legacyData"
import { collectionRepository } from "@/mocks/repositories/collections"
import type { SessionUser } from "@/shared/types"
import {
  buildNotification,
  markNotificationRows,
  visibleNotifications,
  type NotificationInput,
} from "./notificationCenter"

// Preserve the repository export for existing consumers.
export const mockUserNotificationsRepository = collectionRepository("mockUserNotifications")
export type { NotificationInput, NotificationRecipient } from "./notificationCenter"

/** Use this inside an existing transactDemo callback to commit event and notice together. */
export function appendNotification(draft: DemoCollections, input: NotificationInput) {
  let id = nextDemoId()
  while (draft.mockUserNotifications.some((row) => row.id === id)) id = nextDemoId()
  const row = buildNotification(input, id)
  draft.mockUserNotifications.unshift(row)
  return row
}

/** Shared entry point for feature modules outside an existing transaction. */
export function sendNotification(input: NotificationInput) {
  return transactDemo((draft) => appendNotification(draft, input))
}

export function listNotifications(user: SessionUser) {
  return visibleNotifications(readDemo().mockUserNotifications, user)
}

export function markNotificationRead(user: SessionUser, id: number) {
  return transactDemo((draft) => markNotificationRows(draft.mockUserNotifications, user, id))
}

export function markAllNotificationsRead(user: SessionUser) {
  return transactDemo((draft) => markNotificationRows(draft.mockUserNotifications, user))
}
