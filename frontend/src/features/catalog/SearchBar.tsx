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
        className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#3F3F46]"
        aria-hidden="true"
      />
      <input
        type="search"
        name="catalog-search"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={es.catalog.searchPlaceholder}
        aria-label={es.catalog.searchAriaLabel}
        className="h-11 w-full rounded-xl border-2 border-[#8E887F] bg-white pr-10 pl-10 text-base text-[#141413] transition-colors placeholder:text-[#52525B]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={es.catalog.clearSearch}
          className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#3F3F46] transition-colors hover:bg-[#E7E3DC] hover:text-[#141413]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
