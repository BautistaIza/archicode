import { z } from 'zod'

export const componentTypes = z.enum(['frontend', 'backend', 'database', 'service', 'gateway'])

export const componentSchema = z.object({
  id: z.string().uuid().optional(), // optional for DTO
  name: z.string().min(2).max(100),
  type: componentTypes,
  dependencies: z.array(z.string()).optional(),
  description: z.string().max(1000).optional()
})

export type ComponentSchema = z.infer<typeof componentSchema>
