import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react"
import { canView } from "@/app/router/permissions"
import { downloadDocument } from "@/features/overview/legacyHelpers"
import { getDemoRevision, subscribeDemo } from "@/mocks/legacyData"
import type { DashboardView, SessionUser } from "@/shared/types"
import { Icon } from "@/shared/ui/Icon"
import { notificationIsRead } from "../notificationCenter"
import { listNotifications, markAllNotificationsRead, markNotificationRead } from "../services"

function formatDate(value?: string) {
  if (!value || Number.isNaN(Date.parse(value))) return "Data não registrada"
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(
    new Date(value),
  )
}

export function NotificationCenter({
  user,
  onNavigate,
}: {
  user: SessionUser
  onNavigate: (view: DashboardView) => void
}) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const [open, setOpen] = useState(false)
  const [onlyUnread, setOnlyUnread] = useState(false)
  const [error, setError] = useState("")
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const notifications = listNotifications(user)
  const unread = notifications.filter((row) => !notificationIsRead(row, user)).length
  const visible = onlyUnread
    ? notifications.filter((row) => !notificationIsRead(row, user))
    : notifications

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("keydown", escape)
    }
  }, [open])

  function perform(action: () => void) {
    try {
      action()
      setError("")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível atualizar a notificação.")
    }
  }

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        className="icon-button relative"
        title="Notificações"
        aria-label={`Notificações: ${unread} não lidas`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => {
          setOpen((value) => !value)
          setError("")
        }}
      >
        <Icon name="bell" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full border-2 border-white bg-brand-orange px-1 text-[10px] font-bold text-white"
          >
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      {open && (
        <section
          id={panelId}
          aria-label="Central de notificações"
          className="absolute top-14 -right-12 z-50 w-[min(23rem,calc(100vw-1rem))] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl sm:right-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-3">
            <h2 className="text-base font-extrabold">Notificações</h2>
            <span aria-live="polite" className="badge badge-orange">
              {unread} não lidas
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-y border-slate-100 px-2 py-2">
            <button
              type="button"
              aria-pressed={onlyUnread}
              className="text-xs font-bold text-brand-teal underline underline-offset-2"
              onClick={() => setOnlyUnread((value) => !value)}
            >
              {onlyUnread ? "Mostrar todas" : "Somente não lidas"}
            </button>
            <button
              type="button"
              disabled={!unread}
              className="text-xs font-bold text-brand-teal disabled:cursor-not-allowed disabled:opacity-40"
              onClick={() =>
                perform(() => {
                  markAllNotificationsRead(user)
                })
              }
            >
              Marcar todas como lidas
            </button>
          </div>
          {error && (
            <p
              role="alert"
              className="my-2 rounded-lg bg-orange-soft p-2 text-xs text-brand-orange"
            >
              {error}
            </p>
          )}
          <div className="max-h-[min(26rem,60vh)] space-y-2 overflow-y-auto overscroll-contain p-1 pt-3">
            {!visible.length && (
              <p className="py-8 text-center text-sm text-muted">
                {onlyUnread ? "Nenhuma notificação não lida." : "Nenhuma notificação disponível."}
              </p>
            )}
            {visible.map((row) => {
              const read = notificationIsRead(row, user)
              const view = row.actionView
              return (
                <article
                  key={row.id}
                  className={`rounded-xl border p-3 ${read ? "border-slate-200 bg-white" : "border-teal-200 bg-teal-soft"}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 text-sm font-extrabold wrap-break-word">{row.title}</h3>
                    <span
                      className={`shrink-0 text-[10px] font-bold ${read ? "text-muted" : "text-teal-dark"}`}
                    >
                      {read ? "Lida" : "Não lida"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 wrap-break-word text-muted">{row.message}</p>
                  <p className="mt-2 text-[11px] text-muted">{formatDate(row.createdAt)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    {!read && (
                      <button
                        type="button"
                        className="text-xs font-bold text-brand-teal underline"
                        onClick={() =>
                          perform(() => {
                            markNotificationRead(user, row.id)
                          })
                        }
                      >
                        Marcar como lida
                      </button>
                    )}
                    {view && canView(user.profile, view) && (
                      <button
                        type="button"
                        className="text-xs font-bold text-brand-teal underline"
                        onClick={() =>
                          perform(() => {
                            markNotificationRead(user, row.id)
                            setOpen(false)
                            onNavigate(view)
                          })
                        }
                      >
                        Abrir área
                      </button>
                    )}
                    {row.downloadUrl ? (
                      <a
                        href={row.downloadUrl}
                        download={row.downloadFileName ?? "documento-espfor"}
                        className="text-xs font-bold text-brand-teal underline"
                        onClick={() =>
                          perform(() => {
                            markNotificationRead(user, row.id)
                          })
                        }
                      >
                        Baixar documento
                      </a>
                    ) : row.downloadContent ? (
                      <button
                        type="button"
                        className="text-xs font-bold text-brand-teal underline"
                        onClick={() =>
                          perform(() => {
                            markNotificationRead(user, row.id)
                            downloadDocument(
                              row.downloadTitle ?? "Documento ESPFOR",
                              row.downloadContent ?? "",
                            )
                          })
                        }
                      >
                        Baixar documento
                      </button>
                    ) : null}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
