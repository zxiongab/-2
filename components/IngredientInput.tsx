import React, { useState, KeyboardEvent } from 'react';
import { Ingredient } from '../types';

interface IngredientInputProps {
  ingredients: Ingredient[];
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
  disabled?: boolean;
}

const IngredientInput: React.FC<IngredientInputProps> = ({ ingredients, onAdd, onRemove, disabled }) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      onAdd(inputValue.trim());
      setInputValue('');
    }
  };

  const handleAddClick = () => {
    if (inputValue.trim()) {
      onAdd(inputValue.trim());
      setInputValue('');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative flex items-center">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-stone-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-20 py-4 bg-white border border-stone-200 rounded-2xl text-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all placeholder:text-stone-400"
          placeholder="输入食材，如：土豆、西红柿..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <button
          onClick={handleAddClick}
          disabled={!inputValue.trim() || disabled}
          className="absolute right-2 bg-stone-800 text-white px-4 py-2 rounded-xl hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:hover:bg-stone-800 text-sm font-medium"
        >
          添加
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 min-h-[60px]">
        {ingredients.length === 0 && (
          <p className="text-stone-400 text-sm italic w-full text-center py-2">
            还没有添加食材，快来告诉我冰箱里有什么吧！
          </p>
        )}
        {ingredients.map((ing) => (
          <span
            key={ing.id}
            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800 border border-orange-200 animate-fadeIn"
          >
            {ing.name}
            <button
              onClick={() => onRemove(ing.id)}
              disabled={disabled}
              className="ml-2 -mr-1 h-5 w-5 rounded-full hover:bg-orange-200 flex items-center justify-center transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

export default IngredientInput;
