import React, { useEffect, useState } from 'react';
import { Ingredient } from '../types';

interface CookingPotProps {
  ingredients: Ingredient[];
}

interface VisualIngredient extends Ingredient {
  x: number;
  rotation: number;
  delay: number;
}

const CookingPot: React.FC<CookingPotProps> = ({ ingredients }) => {
  const [visualItems, setVisualItems] = useState<VisualIngredient[]>([]);

  useEffect(() => {
    // Identify new ingredients that aren't in visualItems yet
    const newItems = ingredients.filter(
      (ing) => !visualItems.find((vi) => vi.id === ing.id)
    );

    if (newItems.length > 0) {
      const newVisuals = newItems.map((item) => ({
        ...item,
        // Random horizontal position within the pot (10% to 70%)
        x: 10 + Math.random() * 60,
        // Random rotation
        rotation: Math.random() * 360,
        // Random slight delay for natural feel
        delay: Math.random() * 0.2,
      }));

      setVisualItems((prev) => [...prev, ...newVisuals]);
    }
    
    // Handle removals
    if (ingredients.length < visualItems.length) {
        setVisualItems(prev => prev.filter(vi => ingredients.find(i => i.id === vi.id)));
    }
  }, [ingredients, visualItems]);

  return (
    <div className="relative w-full max-w-md mx-auto h-64 mb-8 flex justify-center items-end z-0">
      {/* The Pot Visual */}
      <div className="relative w-64 h-32">
         {/* Pot Back */}
         <div className="absolute bottom-0 left-0 right-0 h-32 bg-stone-800 rounded-b-[4rem] shadow-xl z-10 border-b-4 border-stone-900 overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-4 bg-stone-700/50"></div>
            {/* Reflection */}
            <div className="absolute bottom-4 right-8 w-24 h-16 bg-white/5 rounded-full transform -rotate-12 blur-xl"></div>
         </div>
         
         {/* Pot Rim (Back part visible behind ingredients) */}
         <div className="absolute -top-4 left-0 right-0 h-8 bg-stone-900 rounded-[100%] z-0 scale-x-95"></div>
      </div>

      {/* Ingredients falling in */}
      <div className="absolute bottom-4 w-64 h-64 z-20 pointer-events-none overflow-hidden rounded-b-[4rem]">
        {visualItems.map((item, index) => (
          <div
            key={item.id}
            className="absolute w-16 h-16 object-contain transition-all duration-700 ease-bounce"
            style={{
              left: `${item.x}%`,
              bottom: `${10 + (index * 5) % 40}%`, // Stack slightly
              transform: `rotate(${item.rotation}deg)`,
              animation: `dropIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards`,
              animationDelay: `${item.delay}s`,
              opacity: 0, // Handled by keyframes
            }}
          >
             {/* Using Pollinations AI for instant real-looking ingredient generation */}
             <img 
                src={`https://image.pollinations.ai/prompt/raw%20fresh%20${encodeURIComponent(item.name)}%20food%20ingredient%20isolated%20on%20white%20background?width=150&height=150&nologo=true`}
                alt={item.name}
                className="w-full h-full drop-shadow-lg select-none"
                onError={(e) => {
                    // Fallback if image fails
                    (e.target as HTMLImageElement).src = 'https://cdn-icons-png.flaticon.com/512/706/706164.png';
                }}
             />
          </div>
        ))}
      </div>

      {/* Pot Rim (Front part) */}
      <div className="absolute bottom-[7.5rem] w-64 h-8 bg-stone-700 rounded-[100%] border border-stone-600 z-30 shadow-inner opacity-90"></div>
      
      {/* Steam Animation */}
      {ingredients.length > 0 && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 flex gap-2 opacity-50 z-0">
            <div className="w-2 h-8 bg-white rounded-full blur-md animate-steam1"></div>
            <div className="w-2 h-10 bg-white rounded-full blur-md animate-steam2 delay-100"></div>
            <div className="w-2 h-6 bg-white rounded-full blur-md animate-steam3 delay-200"></div>
        </div>
      )}
      
      <style>{`
        @keyframes dropIn {
            0% { transform: translateY(-200px) rotate(0deg); opacity: 0; }
            50% { opacity: 1; }
            100% { transform: translateY(0) rotate(${Math.random() * 360}deg); opacity: 1; }
        }
        @keyframes steam1 {
            0% { transform: translateY(0) scaleY(1); opacity: 0; }
            50% { opacity: 0.5; }
            100% { transform: translateY(-20px) scaleY(1.5); opacity: 0; }
        }
        @keyframes steam2 {
            0% { transform: translateY(0) scaleY(1); opacity: 0; }
            50% { opacity: 0.4; }
            100% { transform: translateY(-25px) scaleY(1.2); opacity: 0; }
        }
        @keyframes steam3 {
            0% { transform: translateY(0) scaleY(1); opacity: 0; }
            50% { opacity: 0.3; }
            100% { transform: translateY(-15px) scaleY(1.8); opacity: 0; }
        }
        .ease-bounce {
            transition-timing-function: cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
      `}</style>
    </div>
  );
};

export default CookingPot;
