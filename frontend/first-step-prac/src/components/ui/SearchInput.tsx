// src/components/ui/SearchInput.tsx
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchInput = ({ value, onChange, placeholder = '검색...' }: SearchInputProps) => (
  <div className="relative">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2
      w-4 h-4 text-gray-400 pointer-events-none"
    />
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border
        border-gray-300 dark:border-gray-600
        bg-white dark:bg-gray-800
        text-gray-900 dark:text-gray-100
        placeholder:text-gray-400
        focus:outline-none focus:ring-2 focus:ring-blue-500
        focus:border-blue-500 transition-all"
    />
    {value && (
      <button
        onClick={() => onChange('')}
        className="absolute right-3 top-1/2 -translate-y-1/2
          text-gray-400 hover:text-gray-600"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
);

export default SearchInput;