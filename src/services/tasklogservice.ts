import type { ApiResponse } from '../types/api'
import type { TaskLog, TaskLogForm } from '../types/tasklog'
import api from './api'

export const getTaskLogsByDateRange = async (
  tasklog: TaskLogForm,
): Promise<ApiResponse<TaskLog[]>> => {
  const response = await api.post<ApiResponse<TaskLog[]>>('/tasklogs/daterange', tasklog)

  return response.data
}
