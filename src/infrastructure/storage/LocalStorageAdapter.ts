import type { ComponentRepositoryPort } from '../../core/ports/ComponentRepositoryPort'
import { ArchComponent } from '../../core/entities/ArchComponent'

const STORAGE_KEY = 'archicode.components.v1'

export class LocalStorageAdapter implements ComponentRepositoryPort {
  private async readStorage(): Promise<ArchComponent[]> {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    try {
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed)) {
        // map to ArchComponent instances
        return parsed.map((p) => new ArchComponent(p as ArchComponent))
      }
    } catch {
      // ignore and start fresh
    }
    return []
  }

  private async writeStorage(items: ArchComponent[]): Promise<void> {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }

  public async save(entity: ArchComponent): Promise<ArchComponent> {
    const items = await this.readStorage()
    const index = items.findIndex((c) => c.id === entity.id)
    if (index >= 0) {
      items[index] = entity
    } else {
      items.push(entity)
    }
    await this.writeStorage(items)
    return entity
  }

  public async findAll(): Promise<ReadonlyArray<ArchComponent>> {
    return this.readStorage()
  }

  public async findById(id: string): Promise<ArchComponent | undefined> {
    const items = await this.readStorage()
    return items.find((c) => c.id === id)
  }

  public async remove(id: string): Promise<void> {
    const items = await this.readStorage()
    const filtered = items.filter((c) => c.id !== id)
    await this.writeStorage(filtered)
  }
}
