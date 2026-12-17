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
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={es.catalog.searchPlaceholder}
        aria-label={es.catalog.searchAriaLabel}
        className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50/90 pr-9 pl-9 text-sm text-stone-900 transition outline-none placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-200"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={es.catalog.clearSearch}
          className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-200/70 hover:text-stone-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
