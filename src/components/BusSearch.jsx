import React, { useEffect, useState } from 'react';
import { useDebounce } from '../hooks/useDocumentTitle.js';
import '../styles/search.css';

const BusSearch = ({ onSearch, inputRef, placeholder = 'Search bus, route, or driver...' }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('id');
  const debouncedQuery = useDebounce(searchQuery, 150);

  useEffect(() => {
    onSearch?.({ query: debouncedQuery, type: searchType });
  }, [debouncedQuery, searchType, onSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch?.({ query: searchQuery, type: searchType });
  };

  const handleClear = () => {
    setSearchQuery('');
    onSearch?.({ query: '', type: searchType });
    inputRef?.current?.focus();
  };

  return (
    <div className="search-container">
      <form onSubmit={handleSubmit} role="search" aria-label="Search fleet">
        <div className="search-input-wrap">
          <input
            ref={inputRef}
            type="search"
            aria-label="Search query"
            placeholder={placeholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={handleClear}
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
        </div>
        <select
          aria-label="Search filter field"
          value={searchType}
          onChange={(e) => setSearchType(e.target.value)}
        >
          <option value="id">Bus ID</option>
          <option value="route">Route</option>
          <option value="driver">Driver Name</option>
          <option value="status">Status</option>
        </select>
        <button type="submit">Search</button>
      </form>
    </div>
  );
};

export default BusSearch;
