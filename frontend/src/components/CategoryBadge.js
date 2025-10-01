import React from 'react';
import { getCategoryById } from '../config/pollCategories';

const CategoryBadge = ({ categoryId, size = 'sm' }) => {
  const category = getCategoryById(categoryId);
  const IconComponent = category.icon;

  const sizeClasses = {
    xs: 'px-2 py-1 text-xs',
    sm: 'px-2 py-1 text-sm',
    md: 'px-3 py-1.5 text-base',
    lg: 'px-4 py-2 text-lg'
  };

  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <span 
      className={`inline-flex items-center space-x-1 ${category.color} text-white rounded-full font-medium ${sizeClasses[size]} shadow-sm`}
      title={category.description}
    >
      <IconComponent className={iconSizes[size]} />
      <span>{category.name}</span>
    </span>
  );
};

export default CategoryBadge;