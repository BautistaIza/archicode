import type { ComponentRepositoryPort } from '../../core/ports/ComponentRepositoryPort'
import { ArchComponent } from '../../core/entities/ArchComponent'

export class MockDataAdapter {
  public async seed(repository: ComponentRepositoryPort): Promise<void> {
    const db = new ArchComponent({
      id: crypto.randomUUID(),
      name: 'User Database',
      type: 'database',
      dependencies: [],
      description: 'Stores user records and auth data.'
    })

    const authService = new ArchComponent({
      id: crypto.randomUUID(),
      name: 'Auth Service',
      type: 'service',
      dependencies: [db.id],
      description: 'Handles authentication.'
    })

    const api = new ArchComponent({
      id: crypto.randomUUID(),
      name: 'API Backend',
      type: 'backend',
      dependencies: [authService.id],
      description: 'Exposes REST endpoints.'
    })

    const frontend = new ArchComponent({
      id: crypto.randomUUID(),
      name: 'Web Frontend',
      type: 'frontend',
      dependencies: [api.id],
      description: 'Single-page application.'
    })

    const gateway = new ArchComponent({
      id: crypto.randomUUID(),
      name: 'API Gateway',
      type: 'gateway',
      dependencies: [api.id],
      description: 'Public gateway for routing.'
    })

    // Intentionally add a cycle example for demonstration (commented)
    // api.dependencies.push(frontend.id)

    await repository.save(db)
    await repository.save(authService)
    await repository.save(api)
    await repository.save(frontend)
    await repository.save(gateway)
  }
}
