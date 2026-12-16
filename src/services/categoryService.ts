import api from "./api";
import type { Category, CategoryForm } from "../types/category";
import type { ApiResponse } from "../types/api";

export const getAllCategories = async (): Promise<ApiResponse<Category[]>> => {
  const response = await api.get<ApiResponse<Category[]>>("/categories");

  return response.data;
};

export const createCategory = async (
  category: CategoryForm
): Promise<ApiResponse<Category>> => {
  const response = await api.post<ApiResponse<Category>>(
    "/categories",
    category
  );

  return response.data;
};