import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ChefResponse, Recipe } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Common recipe structure to be reused
const recipeStructure = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Standard name of the dish (e.g. '土豆烧牛肉'). DO NOT use flowery names like '秘制...' or '神仙...'." },
    imageKeyword: { type: Type.STRING, description: "English name of the dish for image generation (e.g. 'Braised Beef with Potatoes')." },
    description: { type: Type.STRING, description: "Short appetizing description" },
    cookingTime: { type: Type.STRING, description: "Estimated time e.g. '15分钟'" },
    difficulty: { type: Type.STRING, description: "Difficulty level e.g. '简单'" },
    calories: { type: Type.STRING, description: "Estimated calories per serving" },
    ingredients: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of ingredients required" 
    },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          step: { type: Type.INTEGER },
          instruction: { type: Type.STRING }
        }
      }
    },
    matchScore: { type: Type.INTEGER, description: "0 to 100 score indicating how well this fits the user's inventory" }
  },
  required: ["name", "imageKeyword", "description", "cookingTime", "difficulty", "ingredients", "steps", "matchScore"]
};

// Define the schema strictly to ensure consistent UI rendering
const recipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    recipes: {
      type: Type.ARRAY,
      description: "List of recipes that can be made with the provided ingredients.",
      items: recipeStructure
    },
    suggestions: {
      type: Type.ARRAY,
      description: "Suggestions for what to buy if the current ingredients are not enough for a great meal.",
      items: {
        type: Type.OBJECT,
        properties: {
          missingIngredient: { type: Type.STRING, description: "The ingredient to buy" },
          targetDish: { type: Type.STRING, description: "The dish you could make with this extra ingredient" },
          reason: { type: Type.STRING, description: "Why this is a good addition" }
        },
        required: ["missingIngredient", "targetDish", "reason"]
      }
    },
    chefComment: { type: Type.STRING, description: "A brief, friendly comment from the chef about the selection." }
  },
  required: ["recipes", "suggestions", "chefComment"]
};

const singleRecipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    recipe: recipeStructure
  }
};

export const generateRecipes = async (ingredients: string[]): Promise<ChefResponse> => {
  if (!ingredients || ingredients.length === 0) {
    throw new Error("No ingredients provided");
  }

  const prompt = `
    我是你的智能大厨。
    用户目前拥有的食材是: ${ingredients.join(", ")}。
    
    请完成以下任务：
    1. 基于现有食材，推荐3-5道可以制作的菜谱。尽量优先使用用户拥有的食材，但也默认为用户拥有基础调料（如油、盐、酱油、糖等）。
    2. 如果现有食材只能做出很单调的菜，或者搭配不当，请在 "suggestions" 字段中推荐用户去购买1-2种关键食材，并说明买回来可以做什么好吃的。
    3. **非常重要**: 菜谱名称 (name) 必须是标准的、通用的中文菜名。
    4. **关键**: 请为每道菜提供一个 imageKeyword (英语)，用于生成精确的美食图片。
    5. 返回 JSON 格式。
    6. 语言必须是中文 (Simplified Chinese)，除了 imageKeyword 字段用英文。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
        temperature: 0.4, 
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text) as ChefResponse;
      // Add IDs manually since the model doesn't need to manage UUIDs
      data.recipes = data.recipes.map((r, index) => ({ ...r, id: `recipe-${index}-${Date.now()}` }));
      return data;
    }
    
    throw new Error("No response text received");
  } catch (error) {
    console.error("Error generating recipes:", error);
    throw error;
  }
};

export const generateReplacementRecipe = async (ingredients: string[], excludedNames: string[]): Promise<Recipe> => {
  const prompt = `
    我是你的智能大厨。
    用户目前的食材是: ${ingredients.join(", ")}。
    
    用户不喜欢以下这些菜谱: ${excludedNames.join(", ")}。
    
    请根据食材，推荐 **1道** 新的、不同的菜谱。
    必须避开上述“不喜欢的菜谱”。
    
    要求：
    1. 标准中文菜名。
    2. 提供 imageKeyword (英语)。
    3. 返回 JSON 格式。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: singleRecipeSchema,
        temperature: 0.7, // Higher temperature for variety
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text) as { recipe: Recipe };
      const newRecipe = data.recipe;
      newRecipe.id = `recipe-replaced-${Date.now()}`;
      return newRecipe;
    }
    throw new Error("Failed to generate replacement recipe");
  } catch (error) {
    console.error("Error generating replacement recipe:", error);
    throw error;
  }
};
