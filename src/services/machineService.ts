import api from './api'
import type { Category, CategoryForm } from '../types/category'
import type { ApiResponse } from '../types/api'
import type { MachineForm, Machine } from '../types/machine'

export const getAllMachines = async (): Promise<ApiResponse<Machine[]>> => {
  const response = await api.get<ApiResponse<Machine[]>>('/machines')

  return response.data
}

export const getSingleMachine = async (id: string): Promise<ApiResponse<Machine>> => {
  const response = await api.get<ApiResponse<Machine>>(`/machines/${id}`)

  return response.data
}

export const createMachine = async (machine: MachineForm): Promise<ApiResponse<Machine>> => {
  const response = await api.post<ApiResponse<Machine>>('/machines', machine)

  return response.data
}

export const updateMachine = async (machine: MachineForm): Promise<ApiResponse<Machine>> => {
  const response = await api.put<ApiResponse<Machine>>(`/machines/${machine.id}`, machine)

  return response.data
}

export const deleteSingleMachine = async (id: string): Promise<ApiResponse<Category>> => {
  const response = await api.delete<ApiResponse<Category>>(`/machines/${id}`)

  return response.data
}
