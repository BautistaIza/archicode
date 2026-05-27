import type { ComponentRepositoryPort } from '../core/ports/ComponentRepositoryPort'
import type { ValidatorPort } from '../core/ports/ValidatorPort'
import { ListComponentsUseCase } from '../core/use-cases/ListComponentsUseCase'
import { CreateComponentUseCase } from '../core/use-cases/CreateComponentUseCase'
import { ValidateArchitectureUseCase } from '../core/use-cases/ValidateArchitectureUseCase'
import type { ArchComponent, CreateComponentDTO, ComponentType } from '../core/entities/ArchComponent'

// Simple small UI helper functions
const el = (tag: string, cls?: string) => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  return e
}

export class App {
  private readonly root: HTMLElement
  private readonly repository: ComponentRepositoryPort
  private readonly validator: ValidatorPort

  constructor(root: HTMLElement, repository: ComponentRepositoryPort, validator: ValidatorPort) {
    this.root = root
    this.repository = repository
    this.validator = validator
  }

  public mount(): void {
    this.render()
  }

  private async render(): Promise<void> {
    this.root.innerHTML = ''

    const header = el('header', 'app-header')
    header.innerHTML = `<h1>ArchiCode — Diseñador de Arquitectura</h1><p>Diseña componentes, valida reglas y persiste localmente.</p>`

    const container = el('div', 'app-container')
    container.style.display = 'grid'
    container.style.gridTemplateColumns = '1fr 420px'
    container.style.gap = '20px'

    const left = el('div', 'left')
    const right = el('aside', 'right')

    // left: list + validate
    const listSection = el('section')
    listSection.appendChild(this.createListHeader())
    listSection.appendChild(await this.createList())

    // right: form
    const formSection = el('section')
    formSection.appendChild(this.createForm())

    left.appendChild(listSection)
    right.appendChild(formSection)

    container.appendChild(left)
    container.appendChild(right)

    this.root.appendChild(header)
    this.root.appendChild(container)

    // initial validate and show messages
    await this.runValidationAndRender(listSection)
  }

  private createListHeader(): HTMLElement {
    const header = el('div', 'list-header')
    header.innerHTML = `<h2>Componentes</h2><button id="validateBtn">Validar Arquitectura</button>`
    header.querySelector<HTMLButtonElement>('#validateBtn')!.addEventListener('click', async () => {
      const listSection = this.root.querySelector('.left section') as HTMLElement
      await this.runValidationAndRender(listSection)
    })
    return header
  }

  private async createList(): Promise<HTMLElement> {
    const wrapper = el('div', 'component-list')
    const usecase = new ListComponentsUseCase(this.repository)
    const components = await usecase.execute()

    components.forEach((c) => {
      const item = el('div', 'component-item')
      item.dataset.id = c.id
      item.innerHTML = `<strong>${escapeHtml(c.name)}</strong> <span class="muted">(${c.type})</span>
        <div class="desc">${escapeHtml(c.description ?? '')}</div>
        <div class="deps">Dependencias: ${c.dependencies.map((d) => escapeHtml(d)).join(', ')}</div>`

      const remove = el('button', 'remove')
      remove.textContent = 'Eliminar'
      remove.addEventListener('click', async () => {
        await this.repository.remove(c.id)
        await this.render()
      })

      item.appendChild(remove)
      wrapper.appendChild(item)
    })

    return wrapper
  }

  private createForm(): HTMLElement {
    const form = el('form', 'component-form') as HTMLFormElement

    const title = el('h2')
    title.textContent = 'Crear Componente'

    const nameLabel = el('label')
    nameLabel.textContent = 'Nombre'
    const nameInput = el('input') as HTMLInputElement
    nameInput.name = 'name'
    nameInput.required = true

    const typeLabel = el('label')
    typeLabel.textContent = 'Tipo'
    const typeSelect = el('select') as HTMLSelectElement
    typeSelect.name = 'type'
    ;['frontend', 'backend', 'database', 'service', 'gateway'].forEach((t) => {
      const o = el('option') as HTMLOptionElement
      o.value = t
      o.textContent = t
      typeSelect.appendChild(o)
    })

    const depsLabel = el('label')
    depsLabel.textContent = 'Dependencias (selecciona cero o más)'
    const depsSelect = el('select') as HTMLSelectElement
    depsSelect.name = 'dependencies'
    depsSelect.multiple = true
    depsSelect.size = 6

    const descLabel = el('label')
    descLabel.textContent = 'Descripción'
    const descInput = el('textarea') as HTMLTextAreaElement
    descInput.name = 'description'

    const submit = el('button') as HTMLButtonElement
    submit.type = 'submit'
    submit.textContent = 'Crear'

    const validationBox = el('div', 'validation')

    // populate dependencies options from repo
    const refreshDeps = async () => {
      depsSelect.innerHTML = ''
      const list = await new ListComponentsUseCase(this.repository).execute()
      list.forEach((c) => {
        const o = el('option') as HTMLOptionElement
        o.value = c.id
        o.textContent = `${c.name} (${c.type})`
        depsSelect.appendChild(o)
      })
    }

    // real-time validation using validator
    const showValidation = async () => {
      const dto: CreateComponentDTO = {
        name: nameInput.value,
        type: typeSelect.value as ComponentType,
        dependencies: Array.from(depsSelect.selectedOptions).map((o) => o.value),
        description: descInput.value || undefined
      }
      const result = await this.validator.validateComponent(dto as unknown as Partial<ArchComponent>)
      validationBox.innerHTML = ''
      if (!result.success) {
        result.errors.forEach((e) => {
          const p = el('div', 'error')
          p.textContent = e.message
          validationBox.appendChild(p)
        })
      } else {
        const ok = el('div', 'ok')
        ok.textContent = 'Se ve bien.'
        validationBox.appendChild(ok)
      }
    }

    // wire events
    nameInput.addEventListener('input', showValidation)
    typeSelect.addEventListener('change', showValidation)
    descInput.addEventListener('input', showValidation)
    depsSelect.addEventListener('change', showValidation)

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault()
      const dto: CreateComponentDTO = {
        name: nameInput.value,
        type: typeSelect.value as ComponentType,
        dependencies: Array.from(depsSelect.selectedOptions).map((o) => o.value),
        description: descInput.value || undefined
      }

      try {
        const usecase = new CreateComponentUseCase(this.repository, this.validator)
        await usecase.execute(dto)
        await refreshDeps()
        await this.render()
      } catch (err) {
        validationBox.innerHTML = ''
        const msg = (err instanceof Error) ? err.message : String(err)
        const p = el('div', 'error')
        p.textContent = msg
        validationBox.appendChild(p)
      }
    })

    // layout
    form.appendChild(title)
    form.appendChild(nameLabel)
    form.appendChild(nameInput)
    form.appendChild(typeLabel)
    form.appendChild(typeSelect)
    form.appendChild(depsLabel)
    form.appendChild(depsSelect)
    form.appendChild(descLabel)
    form.appendChild(descInput)
    form.appendChild(submit)
    form.appendChild(validationBox)

    // initialize dependency options
    refreshDeps()

    return form
  }

  private async runValidationAndRender(listSection: HTMLElement): Promise<void> {
    const components = await new ListComponentsUseCase(this.repository).execute()
    const validatorUsecase = new ValidateArchitectureUseCase(this.validator)
    const result = await validatorUsecase.execute(components)

    // render validation errors area
    let errorsBox = this.root.querySelector('.validation-summary') as HTMLElement | null
    if (!errorsBox) {
      errorsBox = el('div', 'validation-summary')
      listSection.appendChild(errorsBox)
    }
    errorsBox.innerHTML = ''

    if (!result.success) {
      const list = el('ul')
      result.errors.forEach((e) => {
        const li = el('li')
        li.textContent = e.id ? `[${e.id}] ${e.message}` : e.message
        list.appendChild(li)
      })
      errorsBox.appendChild(list)
    } else {
      const ok = el('div', 'ok')
      ok.textContent = 'Sin errores de validación arquitectónica.'
      errorsBox.appendChild(ok)
    }

    // refresh list to show any changes
    const newList = await this.createList()
    const existing = listSection.querySelector('.component-list')
    if (existing) existing.replaceWith(newList)
  }
}

function escapeHtml(s: string): string {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
