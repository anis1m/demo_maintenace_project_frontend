export interface TaskLog {
  id: number
  taskId: number
  duedate?: Date
  completed_date?: Date
}

export interface TaskLogForm {
  taskId?: number
  startDate?: string
  endDate?: string
}
