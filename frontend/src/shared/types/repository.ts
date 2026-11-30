export interface Entity {
  id: string
}
export interface Repository<T extends Entity> {
  list(): Promise<T[]>
  get(id: string): Promise<T | null>
  create(data: T): Promise<T>
  update(id: string, data: T): Promise<T>
}

export interface DataRepository<T extends { id: string | number }> {
  list(): Promise<T[]>
  get(id: T["id"]): Promise<T | null>
  create(data: T): Promise<T>
  update(id: T["id"], data: T): Promise<T>
}
