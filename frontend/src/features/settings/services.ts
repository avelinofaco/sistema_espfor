import { requireAction } from "@/app/router/permissions"
import { readDemo, transactDemo } from "@/mocks/legacyData"
import type { Profile } from "@/shared/types"
import type { AuxiliaryCategory, AuxiliaryItem } from "./types"

export const auxiliaryCategoryLabels: Record<AuxiliaryCategory, string> = {
  healthUnits: "Unidades de saúde",
  sectors: "Setores",
  professions: "Categorias profissionais",
  assessmentTypes: "Tipos de avaliação",
}

/** Outros módulos podem consultar itens ativos ou incluir inativos para exibir referências históricas. */
export function listAuxiliaryItems(
  category?: AuxiliaryCategory,
  options: { activeOnly?: boolean } = {},
): AuxiliaryItem[] {
  return readDemo().auxiliaryItems.filter(
    (item) => (!category || item.category === category) && (!options.activeOnly || item.active),
  )
}
export function saveAuxiliaryItem(actor: Profile, input: AuxiliaryItem): AuxiliaryItem {
  requireAction("system.write", actor)
  const name = input.name.trim().replace(/\s+/g, " ")
  if (!name) throw Error("Informe o nome do item.")
  if (!(input.category in auxiliaryCategoryLabels)) throw Error("Selecione uma categoria válida.")
  return transactDemo((draft) => {
    if (
      draft.auxiliaryItems.some(
        (item) =>
          item.id !== input.id &&
          item.category === input.category &&
          item.name.localeCompare(name, "pt-BR", { sensitivity: "base" }) === 0,
      )
    )
      throw Error("Já existe um item com esse nome nesta categoria.")
    const index = draft.auxiliaryItems.findIndex((item) => item.id === input.id)
    const item = { ...input, name }
    if (index === -1) draft.auxiliaryItems.push(item)
    else draft.auxiliaryItems[index] = item
    return item
  })
}

export function deleteAuxiliaryItem(actor: Profile, id: string): void {
  requireAction("system.write", actor)
  transactDemo((draft) => {
    const index = draft.auxiliaryItems.findIndex((item) => item.id === id)
    if (index === -1) throw Error("Item não encontrado.")
    draft.auxiliaryItems.splice(index, 1)
  })
}
