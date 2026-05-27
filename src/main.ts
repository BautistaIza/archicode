import './style.css'
import { App } from './app/App'
import { LocalStorageAdapter } from './infrastructure/storage/LocalStorageAdapter'
import { ZodValidatorAdapter } from './infrastructure/validation/ZodValidatorAdapter'
import { MockDataAdapter } from './infrastructure/adapters/MockDataAdapter'

async function bootstrap(): Promise<void> {
  try {
    const appRoot = document.querySelector<HTMLDivElement>('#app')
    if (!appRoot) {
      throw new Error('Root element #app not found in DOM')
    }

    const storage = new LocalStorageAdapter()
    const validator = new ZodValidatorAdapter()

    // seed mock data if storage empty
    const hasData = (await storage.findAll()).length > 0
    if (!hasData) {
      const mock = new MockDataAdapter()
      await mock.seed(storage)
    }

    const app = new App(appRoot, storage, validator)
    app.mount()
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('Bootstrap error:', msg, err)
    const appRoot = document.querySelector<HTMLDivElement>('#app')
    if (appRoot) {
      appRoot.innerHTML = `<div style="padding:20px;color:red;">Error: ${msg}</div>`
    }
  }
}

document.addEventListener('DOMContentLoaded', bootstrap)
