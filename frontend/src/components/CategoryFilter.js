import React from 'react';
import { Filter, X } from 'lucide-react';
import { getAllCategories, getCategoryById } from '../config/pollCategories';

const CategoryFilter = ({ selectedCategory, onCategoryChange }) => {
  const categories = getAllCategories();
  const selected = selectedCategory ? getCategoryById(selectedCategory) : null;

  const handleCategoryClick = (categoryId) => {
    if (selectedCategory === categoryId) {
      onCategoryChange(null); // Clear filter if same category is clicked
    } else {
      onCategoryChange(categoryId);
    }
  };

  return (
    <div className="mb-6">
      <div className="flex items-center space-x-2 mb-4">
        <Filter className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Filter by Category</h3>
        {selectedCategory && (
          <button
            onClick={() => onCategoryChange(null)}
            className="flex items-center space-x-1 px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
          >
            <span>Clear</span>
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((category) => {
          const isSelected = selectedCategory === category.id;
          const IconComponent = category.icon;
          
          return (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                isSelected
                  ? `${category.color} text-white shadow-lg transform scale-105`
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>

      {selectedCategory && (
        <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${selected.color}`}></div>
            <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
              Showing polls in: {selected.name}
            </span>
          </div>
          <p className="text-sm text-blue-600 dark:text-blue-300 mt-1">
            {selected.description}
          </p>
        </div>
      )}
    </div>
  );
};

export default CategoryFilter;