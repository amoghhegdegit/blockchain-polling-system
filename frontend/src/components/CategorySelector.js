import React, { useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { getAllCategories, getCategoryById } from '../config/pollCategories';

const CategorySelector = ({ selectedCategory, onCategoryChange, placeholder = "Select a category" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const categories = getAllCategories();
  const selected = getCategoryById(selectedCategory);

  const handleCategorySelect = (category) => {
    onCategoryChange(category.id);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 text-left bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {selectedCategory ? (
              <>
                <div className={`w-4 h-4 rounded-full ${selected.color}`}></div>
                <selected.icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                <span className="text-gray-900 dark:text-white">{selected.name}</span>
              </>
            ) : (
              <span className="text-gray-500 dark:text-gray-400">{placeholder}</span>
            )}
          </div>
          <ChevronDown 
            className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
          />
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => handleCategorySelect(category)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between group"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full ${category.color}`}></div>
                <category.icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                <div>
                  <div className="text-gray-900 dark:text-white font-medium">{category.name}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{category.description}</div>
                </div>
              </div>
              {selectedCategory === category.id && (
                <Check className="w-5 h-5 text-blue-500" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Overlay to close dropdown when clicking outside */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default CategorySelector;