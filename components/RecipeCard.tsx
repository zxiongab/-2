import React, { useState } from 'react';
import { Recipe } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
  onRegenerate: (id: string) => void;
  isRegenerating: boolean;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onRegenerate, isRegenerating }) => {
  const [expanded, setExpanded] = useState(false);
  
  // Use Pollinations AI with the specific imageKeyword (English) if available, otherwise name
  // Added parameters for better food photography quality
  const searchTerm = recipe.imageKeyword || recipe.name;
  const imageUrl = `https://image.pollinations.ai/prompt/delicious cooked meal ${encodeURIComponent(searchTerm)}, professional food photography, soft lighting, 4k, high resolution?width=600&height=400&nologo=true&seed=${recipe.id}`;

  const openSearch = (platform: 'xhs' | 'douyin') => {
    const query = encodeURIComponent(recipe.name);
    let url = '';
    if (platform === 'xhs') {
        url = `https://www.xiaohongshu.com/search_result?keyword=${query}&source=web_search_result_notes`;
    } else {
        url = `https://www.douyin.com/search/${query}`;
    }
    window.open(url, '_blank');
  };

  return (
    <div className={`bg-white rounded-2xl shadow-md overflow-hidden border border-stone-100 hover:shadow-xl transition-all duration-300 flex flex-col h-full ${isRegenerating ? 'opacity-70 scale-[0.98] pointer-events-none' : ''}`}>
      <div className="relative h-48 overflow-hidden group">
        {isRegenerating && (
          <div className="absolute inset-0 z-20 bg-black/20 backdrop-blur-sm flex items-center justify-center">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
        )}
        
        <img 
          src={imageUrl} 
          alt={recipe.name} 
          loading="lazy"
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
          onError={(e) => {
             // Fallback if generation fails
             (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${recipe.id}/600/400`;
          }}
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-stone-800 shadow-sm">
           🔥 {recipe.calories || '未知'} kcal
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-12">
            <h3 className="text-white text-xl font-bold shadow-sm">{recipe.name}</h3>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <p className="text-stone-600 text-sm mb-4 line-clamp-2">{recipe.description}</p>

        <div className="flex items-center justify-between mb-4 text-sm font-medium text-stone-500 bg-stone-50 p-3 rounded-xl">
          <div className="flex items-center gap-1">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
               <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
             {recipe.cookingTime}
          </div>
          <div className="flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full ${recipe.difficulty === '简单' ? 'bg-green-500' : recipe.difficulty === '困难' ? 'bg-red-500' : 'bg-yellow-500'}`}></span>
            {recipe.difficulty}
          </div>
          <div className="flex items-center gap-1 text-orange-600">
            匹配度: {recipe.matchScore}%
          </div>
        </div>

        <div className="mb-4">
          <h4 className="font-bold text-stone-800 mb-2 text-sm uppercase tracking-wider">所需食材</h4>
          <div className="flex flex-wrap gap-2">
            {recipe.ingredients.map((ing, i) => (
              <span key={i} className="text-xs bg-stone-100 text-stone-600 px-2 py-1 rounded-md border border-stone-200">
                {ing}
              </span>
            ))}
          </div>
        </div>

        {expanded && (
          <div className="mt-4 pt-4 border-t border-stone-100 animate-fadeIn">
             <h4 className="font-bold text-stone-800 mb-3 text-sm uppercase tracking-wider">烹饪步骤</h4>
             <ol className="space-y-4 relative border-l border-stone-200 ml-2">
               {recipe.steps.map((step, idx) => (
                 <li key={idx} className="ml-4">
                    <span className="absolute -left-[5px] mt-1.5 w-2.5 h-2.5 rounded-full bg-orange-400"></span>
                    <p className="text-stone-700 text-sm leading-relaxed">
                      <span className="font-semibold text-stone-900 mr-1">步骤 {step.step}:</span>
                      {step.instruction}
                    </p>
                 </li>
               ))}
             </ol>
          </div>
        )}

        <div className="mt-auto pt-4 space-y-3">
          <button 
            onClick={() => setExpanded(!expanded)}
            className="w-full py-2.5 rounded-xl bg-stone-100 text-stone-700 font-medium hover:bg-stone-200 transition-colors text-sm flex items-center justify-center gap-2"
          >
            {expanded ? '收起步骤' : '查看详细做法'}
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => openSearch('xhs')}
              className="flex items-center justify-center gap-2 py-2 rounded-xl bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 transition-colors text-sm font-bold"
            >
               <span className="text-lg">📕</span> 小红书做法
            </button>
            <button 
              onClick={() => openSearch('douyin')}
              className="flex items-center justify-center gap-2 py-2 rounded-xl bg-stone-900 text-white hover:bg-black transition-colors text-sm font-bold"
            >
               <span className="text-lg">🎵</span> 抖音视频
            </button>
          </div>

          <button 
            onClick={() => onRegenerate(recipe.id)}
            disabled={isRegenerating}
            className="w-full py-2 rounded-xl border border-stone-200 text-stone-500 hover:bg-stone-50 hover:text-stone-800 transition-colors text-sm flex items-center justify-center gap-2 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            不喜欢？换一道
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;
