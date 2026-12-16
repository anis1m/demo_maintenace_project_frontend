export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface CategoryForm {
  name: string;
  description: string;
}