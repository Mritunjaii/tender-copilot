import { useState } from 'react';

export default function TenderSearchBar({ onSearch, placeholder = 'Search tenders by title, organization, or sector…' }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(value);
  };

  const handleChange = (v) => {
    setValue(v);
    if (v === '') onSearch(''); // clear search instantly
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex gap-2">
      <div className="relative flex-1">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">🔍</span>
        <input
          type="text"
          id="tender-search-input"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-gray-800 border border-gray-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
        />
        {value && (
          <button
            type="button"
            onClick={() => handleChange('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors text-lg"
          >
            ×
          </button>
        )}
      </div>
      <button
        type="submit"
        className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-2xl transition-colors shadow-lg shadow-blue-600/20 flex-shrink-0"
      >
        Search
      </button>
    </form>
  );
}
