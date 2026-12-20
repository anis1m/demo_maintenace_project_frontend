import type { Task } from '@/types/task'
import type { ApiResponse } from '../types/api'
import type { TaskLog, TaskLogForm } from '../types/tasklog'
import api from './api'
import type { Category } from '@/types/category'
import type { Machine } from '@/types/machine'

export const getTaskLogsByDateRange = async (
  tasklog: TaskLogForm,
): Promise<ApiResponse<TaskLog[]>> => {
  const response = await api.post<ApiResponse<TaskLog[]>>('/tasklogs/daterange', tasklog)

  return response.data
}

export const getDueTaskLog = async (
  tasklog: TaskLogForm,
): Promise<
  ApiResponse<
    {
      ranked_logs: TaskLog
      tasks: Task
      machines: Machine
      categories: Category
    }[]
  >
> => {
  const response = await api.post<
    ApiResponse<
      {
        ranked_logs: TaskLog
        tasks: Task
        machines: Machine
        categories: Category
      }[]
    >
  >('/tasklogs/due', tasklog)

  return response.data
}
