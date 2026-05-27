import type { ComponentRepositoryPort } from '../ports/ComponentRepositoryPort'
import type { ValidatorPort, ValidationResult } from '../ports/ValidatorPort'
import { ArchComponent } from '../entities/ArchComponent'
import type { CreateComponentDTO } from '../entities/ArchComponent'

// simple UUID generator
const generateId = (): string => crypto.randomUUID()

export class CreateComponentUseCase {
  private readonly repository: ComponentRepositoryPort
  private readonly validator: ValidatorPort

  constructor(repository: ComponentRepositoryPort, validator: ValidatorPort) {
    this.repository = repository
    this.validator = validator
  }

  // returns the created component or throws if validation fails
  public async execute(dto: CreateComponentDTO): Promise<ArchComponent> {
    // early validation for DTO shape using validator
    const partial: Partial<ArchComponent> = {
      name: dto.name,
      type: dto.type,
      dependencies: dto.dependencies,
      description: dto.description
    }

    const result: ValidationResult = await this.validator.validateComponent(partial)
    if (!result.success) {
      // throw a domain-level error with messages
      throw new Error(result.errors.map((e) => e.message).join('; '))
    }

    const entity = new ArchComponent({ id: generateId(), ...dto })
    return this.repository.save(entity)
  }
}
