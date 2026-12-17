import { Search, X } from 'lucide-react';
import { es } from '../../i18n/es';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-stone-400"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={es.catalog.searchPlaceholder}
        aria-label={es.catalog.searchAriaLabel}
        className="w-full rounded-xl border border-stone-200 bg-white py-3 pr-10 pl-11 text-sm text-stone-900 shadow-xs transition outline-none placeholder:text-stone-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={es.catalog.clearSearch}
          className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
