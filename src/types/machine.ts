import type { TaskForm } from './task'

export interface MachineForm {
  name: string
  description: string
  categoryId: number
  tasks: TaskForm[]
}

export interface Machine {
  id: number
  name: string
  description?: string
  categoryId: number
}
