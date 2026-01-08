export interface Recipe {
  id: string;
  title: string;
  description?: string;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
  recipeId?: string;
}
