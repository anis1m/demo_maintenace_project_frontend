import api from './api'
import type { Category, CategoryForm } from '../types/category'
import type { ApiResponse } from '../types/api'
import type { Task } from '../types/task'

export const getAllTasks = async (): Promise<ApiResponse<Task[]>> => {
  const response = await api.get<ApiResponse<Task[]>>('/tasks')

  return response.data
}

export const getCategoriesDropdown = async (): Promise<ApiResponse<Category[]>> => {
  const response = await api.get<ApiResponse<Category[]>>('/categories/dropdown')

  return response.data
}

export const getSingleCategory = async (id: string): Promise<ApiResponse<Category>> => {
  const response = await api.get<ApiResponse<Category>>(`/categories/${id}`)

  return response.data
}

export const createCategory = async (category: CategoryForm): Promise<ApiResponse<Category>> => {
  const response = await api.post<ApiResponse<Category>>('/categories', category)

  return response.data
}

export const updateCategory = async (category: Category): Promise<ApiResponse<Category>> => {
  const response = await api.put<ApiResponse<Category>>(`/categories/${category.id}`, category)

  return response.data
}

export const deleteSingleCategory = async (id: string): Promise<ApiResponse<Category>> => {
  const response = await api.delete<ApiResponse<Category>>(`/categories/${id}`)

  return response.data
}
