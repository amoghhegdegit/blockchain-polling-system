import React, { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';

const SearchAndFilter = ({ 
  onSearch, 
  onCategoryFilter, 
  onTagFilter, 
  categories, 
  selectedCategory, 
  searchTerm,
  selectedTag 
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm || '');
  const [localTag, setLocalTag] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearch(localSearchTerm);
  };

  const handleTagSearch = (e) => {
    e.preventDefault();
    if (localTag.trim()) {
      onTagFilter(localTag.trim());
      setLocalTag('');
    }
  };

  const clearFilters = () => {
    setLocalSearchTerm('');
    setLocalTag('');
    onSearch('');
    onCategoryFilter('all');
    onTagFilter('');
  };

  return (
    <div className="search-filter-container" style={{
      background: 'white',
      padding: '1.5rem',
      borderRadius: '12px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      marginBottom: '2rem'
    }}>
      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} style={{ marginBottom: '1rem' }}>
        <div style={{ position: 'relative' }}>
          <Search 
            size={20} 
            style={{ 
              position: 'absolute', 
              left: '12px', 
              top: '50%', 
              transform: 'translateY(-50%)', 
              color: '#666' 
            }} 
          />
          <input
            type="text"
            value={localSearchTerm}
            onChange={(e) => setLocalSearchTerm(e.target.value)}
            placeholder="Search polls by title or description..."
            style={{
              width: '100%',
              padding: '12px 12px 12px 44px',
              border: '2px solid #e1e5e9',
              borderRadius: '8px',
              fontSize: '16px',
              transition: 'border-color 0.2s',
              outline: 'none'
            }}
            onFocus={(e) => e.target.style.borderColor = '#007bff'}
            onBlur={(e) => e.target.style.borderColor = '#e1e5e9'}
          />
        </div>
      </form>

      {/* Filter Toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <button
          type="button"
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '8px 16px',
            background: isFilterOpen ? '#007bff' : '#f8f9fa',
            color: isFilterOpen ? 'white' : '#333',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          <Filter size={16} />
          Filters
        </button>

        {(selectedCategory !== 'all' || selectedTag || searchTerm) && (
          <button
            type="button"
            onClick={clearFilters}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '8px 16px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            <X size={14} />
            Clear Filters
          </button>
        )}
      </div>

      {/* Filter Options */}
      {isFilterOpen && (
        <div style={{
          padding: '1rem',
          background: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #dee2e6'
        }}>
          {/* Category Filter */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '600',
              color: '#333'
            }}>
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => onCategoryFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #dee2e6',
                borderRadius: '6px',
                background: 'white',
                fontSize: '14px'
              }}
            >
              <option value="all">All Categories</option>
              {Object.entries(categories).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          {/* Tag Search */}
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '600',
              color: '#333'
            }}>
              Search by Tag
            </label>
            <form onSubmit={handleTagSearch} style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                value={localTag}
                onChange={(e) => setLocalTag(e.target.value)}
                placeholder="Enter a tag..."
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  border: '1px solid #dee2e6',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '8px 16px',
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Search
              </button>
            </form>
            {selectedTag && (
              <div style={{ marginTop: '0.5rem' }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  padding: '4px 8px',
                  background: '#007bff',
                  color: 'white',
                  borderRadius: '4px',
                  fontSize: '12px'
                }}>
                  #{selectedTag}
                  <button
                    onClick={() => onTagFilter('')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'white',
                      cursor: 'pointer',
                      padding: '0',
                      marginLeft: '4px'
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {(searchTerm || selectedCategory !== 'all' || selectedTag) && (
        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #dee2e6' }}>
          <div style={{ fontSize: '14px', color: '#666', marginBottom: '0.5rem' }}>
            Active filters:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {searchTerm && (
              <span style={{
                padding: '4px 8px',
                background: '#e9ecef',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#495057'
              }}>
                Search: "{searchTerm}"
              </span>
            )}
            {selectedCategory !== 'all' && (
              <span style={{
                padding: '4px 8px',
                background: '#e9ecef',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#495057'
              }}>
                Category: {categories[selectedCategory]}
              </span>
            )}
            {selectedTag && (
              <span style={{
                padding: '4px 8px',
                background: '#e9ecef',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#495057'
              }}>
                Tag: #{selectedTag}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchAndFilter;