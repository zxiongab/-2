import React, { useState, useRef } from 'react';
import { Ingredient, ChefResponse } from './types';
import IngredientInput from './components/IngredientInput';
import RecipeCard from './components/RecipeCard';
import ShoppingList from './components/ShoppingList';
import { generateRecipes, generateReplacementRecipe } from './services/geminiService';

const App: React.FC = () => {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [response, setResponse] = useState<ChefResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleAddIngredient = (name: string) => {
    const newIngredient: Ingredient = {
      id: Date.now().toString(),
      name,
    };
    setIngredients((prev) => [...prev, newIngredient]);
  };

  const handleRemoveIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((ing) => ing.id !== id));
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) return;

    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      const ingredientNames = ingredients.map(i => i.name);
      const result = await generateRecipes(ingredientNames);
      setResponse(result);
      // Smooth scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setError("抱歉，AI大厨好像有点忙，请稍后再试一下。(请检查API KEY是否正确)");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerateRecipe = async (recipeId: string) => {
    if (!response) return;
    
    setRegeneratingId(recipeId);
    try {
        const ingredientNames = ingredients.map(i => i.name);
        // Get all current recipe names to avoid duplicates
        const currentNames = response.recipes.map(r => r.name);
        
        const newRecipe = await generateReplacementRecipe(ingredientNames, currentNames);
        
        setResponse(prev => {
            if (!prev) return null;
            return {
                ...prev,
                recipes: prev.recipes.map(r => r.id === recipeId ? newRecipe : r)
            };
        });
    } catch (err) {
        console.error("Failed to replace recipe", err);
        // Optional: Show a toast or error specific to this action
    } finally {
        setRegeneratingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero Section */}
      <header className="relative bg-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1495521821378-860dd9e1058c?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-5"></div>
        <div className="relative max-w-6xl mx-auto px-4 pt-12 pb-20 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-sm font-semibold mb-6 animate-bounce">
            🥘 今天吃什么？
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-stone-900 tracking-tight mb-6">
            你的 <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">智能菜谱</span> 生成器
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-stone-600 mb-12">
            往“锅”里加点食材，看看能变出什么美味！支持一键直达小红书/抖音教程。
          </p>

          <IngredientInput
            ingredients={ingredients}
            onAdd={handleAddIngredient}
            onRemove={handleRemoveIngredient}
            disabled={isLoading}
          />

          <div className="mt-10">
            <button
              onClick={handleGenerate}
              disabled={ingredients.length === 0 || isLoading}
              className={`
                group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200
                ${ingredients.length === 0 || isLoading ? 'bg-stone-300 cursor-not-allowed' : 'bg-stone-900 hover:bg-orange-600 shadow-lg hover:shadow-xl hover:-translate-y-1'}
                rounded-2xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stone-900
              `}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  正在思考美味搭配...
                </>
              ) : (
                <>
                  开始烹饪 (生成菜谱)
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Results Section */}
      <main ref={resultsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-r-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {response && (
          <div className="animate-fadeIn">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-stone-900 mb-4">为您推荐的菜单</h2>
              <p className="text-stone-600 italic max-w-3xl mx-auto text-lg bg-white px-6 py-4 rounded-2xl shadow-sm border border-stone-100">
                " {response.chefComment} "
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {response.recipes.map((recipe) => (
                <RecipeCard 
                    key={recipe.id} 
                    recipe={recipe} 
                    onRegenerate={handleRegenerateRecipe}
                    isRegenerating={regeneratingId === recipe.id}
                />
              ))}
            </div>

            <ShoppingList suggestions={response.suggestions} />
          </div>
        )}
        
        {/* Empty State / Placeholder when no results yet */}
        {!response && !isLoading && ingredients.length > 0 && (
           <div className="text-center text-stone-400 py-12 opacity-50">
              <p className="mb-4">👇 准备好食材，点击“开始烹饪”</p>
           </div>
        )}
      </main>

      <footer className="bg-white border-t border-stone-200 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-stone-500 text-sm">
          <p>Powered by Google Gemini</p>
          <p className="mt-2">
            Note: AI generated recipes may vary. Always use your best judgment when cooking.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
