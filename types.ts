export interface Ingredient {
  id: string;
  name: string;
}

export interface RecipeStep {
  step: number;
  instruction: string;
}

export interface Recipe {
  id: string;
  name: string;
  imageKeyword?: string; // English keyword for image generation
  description: string;
  cookingTime: string; // e.g., "20分钟"
  difficulty: string; // e.g., "简单", "中等"
  calories?: string;
  ingredients: string[]; // List of ingredients used
  steps: RecipeStep[];
  matchScore: number; // 0-100, how well it matches input
}

export interface ShoppingSuggestion {
  missingIngredient: string;
  targetDish: string;
  reason: string;
}

export interface ChefResponse {
  recipes: Recipe[];
  suggestions: ShoppingSuggestion[];
  chefComment: string;
}