import type { ValidatorPort, ValidationResult, ValidationError } from '../../core/ports/ValidatorPort'
import type { ArchComponent } from '../../core/entities/ArchComponent'
import { componentSchema } from './schemas'

export class ZodValidatorAdapter implements ValidatorPort {
  public async validateComponent(component: Partial<ArchComponent>): Promise<ValidationResult> {
    const parsed = componentSchema.safeParse({
      id: component.id,
      name: component.name,
      type: component.type,
      dependencies: component.dependencies ?? [],
      description: component.description
    })

    if (!parsed.success) {
      const errors: ValidationError[] = parsed.error.errors.map((e: { message: string }) => ({ message: e.message }))
      return { success: false, errors }
    }

    // Additional DTO rules could be added here (e.g., self-dependency)
    if (component.dependencies && component.id && component.dependencies.includes(component.id)) {
      return { success: false, errors: [{ message: 'Component cannot depend on itself.' }] }
    }

    return { success: true, errors: [] }
  }

  public async validateArchitecture(components: ReadonlyArray<ArchComponent>): Promise<ValidationResult> {
    const errors: ValidationError[] = []

    // 1. Ensure all referenced dependencies exist
    const ids = new Set(components.map((c) => c.id))
    components.forEach((c) => {
      c.dependencies.forEach((dep) => {
        if (!ids.has(dep)) {
          errors.push({ id: c.id, message: `Component ${c.name} references unknown dependency id=${dep}` })
        }
      })
    })

    // 2. Detect circular dependencies
    const cycles = this.findCycles(components)
    cycles.forEach((cycle) => {
      errors.push({ message: `Circular dependency detected: ${cycle.join(' -> ')}` })
    })

    return { success: errors.length === 0, errors }
  }

  // Detect cycles and return arrays of ids representing cycles
  private findCycles(components: ReadonlyArray<ArchComponent>): string[][] {
    const graph = new Map<string, string[]>()
    components.forEach((c) => graph.set(c.id, c.dependencies ?? []))

    const visited = new Set<string>()
    const onStack = new Set<string>()
    const cycles: string[][] = []

    const stack: string[] = []

    const dfs = (node: string) => {
      if (onStack.has(node)) {
        // cycle found: capture cycle from stack
        const idx = stack.indexOf(node)
        if (idx >= 0) {
          cycles.push(stack.slice(idx).concat(node))
        }
        return
      }
      if (visited.has(node)) return
      visited.add(node)
      onStack.add(node)
      stack.push(node)

      const neighbors = graph.get(node) ?? []
      for (const n of neighbors) {
        if (!graph.has(n)) continue
        dfs(n)
      }

      stack.pop()
      onStack.delete(node)
    }

    for (const id of graph.keys()) {
      if (!visited.has(id)) dfs(id)
    }

    return cycles
  }
}
