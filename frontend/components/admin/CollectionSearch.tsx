"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, X } from "lucide-react";

interface CollectionSearchProps {
  onSearch: (value: string) => void;
}

export default function CollectionSearch({ onSearch }: CollectionSearchProps) {
  const [value, setValue] = useState<string>("");
  const [isFocused, setIsFocused] = useState<boolean>(false);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(value);
    }, 400);

    return () => clearTimeout(timer);
  }, [value, onSearch]);

  const handleClear = useCallback(() => {
    setValue("");
    onSearch("");
  }, [onSearch]);

  return (
    <div className="w-full">
      <div className="relative">
        {/* Search Icon */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          <Search className={`w-4 h-4 transition-colors ${
            isFocused ? 'text-gray-900' : 'text-gray-400'
          }`} />
        </div>

        {/* Search Input */}
        <input
          type="text"
          value={value}
          placeholder="Search collections..."
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="w-full h-10 pl-9 pr-8 text-sm bg-white border border-gray-200 rounded-lg 
            focus:border-gray-400 focus:ring-1 focus:ring-gray-200 
            outline-none transition-all placeholder:text-gray-400"
        />

        {/* Clear Button */}
        {value && (
          <button
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-md transition-colors"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5 text-gray-400" />
          </button>
        )}
      </div>
    </div>
  );
}