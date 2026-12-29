import { useState, useMemo, useCallback } from 'react';

const getFieldValue = (item, key) => {
  if (typeof key === 'function') return key(item);
  if (typeof key === 'string' && key.includes('.')) {
    return key.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), item);
  }
  return item?.[key];
};

export const useSearch = (items = [], searchKey = 'name') => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState(searchKey);

  const filteredItems = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return items;

    const keys = Array.isArray(searchType) ? searchType : [searchType];
    return items.filter((item) =>
      keys.some((key) => {
        const value = getFieldValue(item, key);
        if (value == null) return false;
        return String(value).toLowerCase().includes(normalized);
      })
    );
  }, [items, searchQuery, searchType]);

  const handleSearch = useCallback((query, type) => {
    setSearchQuery(typeof query === 'string' ? query : '');
    if (type !== undefined) setSearchType(type);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  return {
    searchQuery,
    searchType,
    filteredItems,
    handleSearch,
    clearSearch,
    setSearchType,
  };
};
