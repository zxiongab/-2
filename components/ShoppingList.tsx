import React from 'react';
import { ShoppingSuggestion } from '../types';

interface ShoppingListProps {
  suggestions: ShoppingSuggestion[];
}

const ShoppingList: React.FC<ShoppingListProps> = ({ suggestions }) => {
  if (suggestions.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 rounded-3xl p-6 md:p-8 mt-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-emerald-100 rounded-full text-emerald-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            </svg>
        </div>
        <div>
            <h2 className="text-xl font-bold text-stone-800">升级你的餐桌</h2>
            <p className="text-sm text-stone-500">现有食材有点单调？买点这个试试：</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suggestions.map((item, idx) => (
          <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-100/50 flex items-start gap-4">
             <div className="bg-stone-100 rounded-lg w-12 h-12 flex items-center justify-center shrink-0 text-2xl">
                🛒
             </div>
             <div>
                <h4 className="font-bold text-stone-800">
                    去买: <span className="text-emerald-600">{item.missingIngredient}</span>
                </h4>
                <p className="text-stone-600 text-sm mt-1">
                    能做: <span className="font-medium text-stone-900">{item.targetDish}</span>
                </p>
                <p className="text-xs text-stone-400 mt-2 italic">
                    "{item.reason}"
                </p>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShoppingList;
