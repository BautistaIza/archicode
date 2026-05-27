export interface Repository<T, ID = string> {
  save(entity: T): Promise<T>
  findAll(): Promise<ReadonlyArray<T>>
  findById(id: ID): Promise<T | undefined>
  remove(id: ID): Promise<void>
}
