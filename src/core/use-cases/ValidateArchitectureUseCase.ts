import type { ValidatorPort, ValidationResult } from '../ports/ValidatorPort'
import type { ArchComponent } from '../entities/ArchComponent'

export class ValidateArchitectureUseCase {
  private readonly validator: ValidatorPort

  constructor(validator: ValidatorPort) {
    this.validator = validator
  }

  public async execute(components: ReadonlyArray<ArchComponent>): Promise<ValidationResult> {
    return this.validator.validateArchitecture(components)
  }
}
