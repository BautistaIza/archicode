import type { ComponentRepositoryPort } from '../ports/ComponentRepositoryPort'
import { ArchComponent } from '../entities/ArchComponent'

export class ListComponentsUseCase {
  private readonly repository: ComponentRepositoryPort

  constructor(repository: ComponentRepositoryPort) {
    this.repository = repository
  }

  public async execute(): Promise<ReadonlyArray<ArchComponent>> {
    return this.repository.findAll()
  }
}
