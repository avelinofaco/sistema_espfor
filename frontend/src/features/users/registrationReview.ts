import { requireAction } from "../../app/router/permissions.ts"
import type { Profile, RegistrationRequest, RegistrationStatus } from "../../shared/types"

export type RegistrationDecision = Exclude<RegistrationStatus, "Pendente">
export type RegistrationFilters = {
  query?: string
  status?: RegistrationStatus | "Todos"
  profile?: Profile | "Todos"
}

export function registrationProfileLabel(profile: Profile) {
  return profile === "Facilitador" ? "Palestrante" : profile
}

export function canReviewRegistration(actor: Profile, target: Profile): boolean {
  return (
    (actor === "Coordenador" && ["Aluno", "Professor", "Facilitador"].includes(target)) ||
    (actor === "Secretária" && target === "Aluno")
  )
}

export function visibleRegistrationRequests(actor: Profile, rows: RegistrationRequest[]) {
  requireAction("registration.review", actor)
  return rows.filter((row) => canReviewRegistration(actor, row.profile))
}

const searchText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()

export function filterRegistrationRequests(
  rows: RegistrationRequest[],
  filters: RegistrationFilters,
) {
  const query = searchText(filters.query ?? "")
  return rows.filter(
    (row) =>
      (!filters.status || filters.status === "Todos" || row.status === filters.status) &&
      (!filters.profile || filters.profile === "Todos" || row.profile === filters.profile) &&
      (!query || searchText(`${row.name} ${row.email}`).includes(query)),
  )
}

/** Validate the current record, not the status of a previously rendered table row. */
export function decideRegistration(
  actor: Profile,
  request: RegistrationRequest,
  decision: RegistrationDecision,
  reason = "",
  reviewedAt = new Date().toISOString(),
): RegistrationRequest {
  requireAction("registration.review", actor)
  if (!canReviewRegistration(actor, request.profile))
    throw Error("Você não tem permissão para analisar este perfil.")
  if (request.status !== "Pendente") throw Error("Esta solicitação não está mais pendente.")
  if (decision !== "Aprovado" && decision !== "Recusado") throw Error("Informe uma decisão válida.")
  const refusalReason = reason.trim()
  if (decision === "Recusado" && !refusalReason) throw Error("Informe o motivo da recusa.")
  return {
    ...request,
    status: decision,
    refusalReason: decision === "Recusado" ? refusalReason : undefined,
    reviewedAt,
    reviewedBy: actor,
  }
}
