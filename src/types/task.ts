export interface Task {
  id: number
  machineId: number
  name: string
  description?: string
  taskdatetype?: 'Day' | 'Month' | 'Year' | null
  taskdatevalue: number
}

export interface TaskForm {
  id?: number
  name: string
  description: string
  taskdatetype?: 'Day' | 'Month' | 'Year' | null
  taskdatevalue: number | null
  completed_date: Date | null
  markascompleted: boolean
}
