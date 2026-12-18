import { ChevronLeft, ChevronRight } from 'lucide-react';
import { es } from '../../i18n/es';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Paginación"
      className="mt-8 flex items-center justify-center gap-3"
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#8E887F] bg-white px-4 py-2 text-base font-bold text-[#141413] transition-colors hover:border-[#003876] hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        {es.pagination.previous}
      </button>

      <span className="tabular-nums text-base font-bold text-[#141413]">
        {es.pagination.pageOf(page, totalPages)}
      </span>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#8E887F] bg-white px-4 py-2 text-base font-bold text-[#141413] transition-colors hover:border-[#003876] hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {es.pagination.next}
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </nav>
  );
}
