import type { TaskForm, Task } from './task'

export interface MachineForm {
  id: number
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
  tasks?: Task[]
}
