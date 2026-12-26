export interface TaskLog {
  id: number
  taskId: number
  duedate?: Date
  completed_date?: Date
  taskdatetype?: 'Day' | 'Month' | 'Year' | null
  taskdatevalue?: number
  remarks?: string
}

export interface TaskLogForm {
  taskId?: number
  startDate?: string
  endDate?: string
}
