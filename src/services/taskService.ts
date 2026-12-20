import api from './api'
import type { Category, CategoryForm } from '../types/category'
import type { ApiResponse } from '../types/api'
import type { Task, TaskForm } from '../types/task'
import type { Machine } from '../types/machine'

export const getAllTasks = async (): Promise<ApiResponse<Task[]>> => {
  const response = await api.get<ApiResponse<Task[]>>('/tasks')

  return response.data
}

export const getCategoriesDropdown = async (): Promise<ApiResponse<Category[]>> => {
  const response = await api.get<ApiResponse<Category[]>>('/categories/dropdown')

  return response.data
}

export const getSingleTask = async (
  id: number,
): Promise<
  ApiResponse<{
    tasks: Task
    machines: Machine
    categories: Category
  }>
> => {
  const response = await api.get<
    ApiResponse<{
      tasks: Task
      machines: Machine
      categories: Category
    }>
  >(`/tasks/${id}`)

  return response.data
}

export const updateTask = async (task: TaskForm): Promise<ApiResponse<Task>> => {
  const response = await api.put<ApiResponse<Task>>(`/tasks/${task.id}`, task)

  return response.data
}

export const deleteSingleTask = async (id: string): Promise<ApiResponse<Task>> => {
  const response = await api.delete<ApiResponse<Task>>(`/tasks/${id}`)

  return response.data
}
