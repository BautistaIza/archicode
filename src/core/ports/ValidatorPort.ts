import { ArchComponent } from '../entities/ArchComponent'

export type ValidationError = {
  id?: string
  message: string
}

export type ValidationResult = {
  success: boolean
  errors: ValidationError[]
}

export interface ValidatorPort {
  // validate a single component (DTO-like) against rules
  validateComponent(component: Partial<ArchComponent>): Promise<ValidationResult>

  // validate full architecture (set of components)
  validateArchitecture(components: ReadonlyArray<ArchComponent>): Promise<ValidationResult>
}
