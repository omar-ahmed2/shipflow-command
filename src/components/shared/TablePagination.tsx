import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const DEFAULT_PAGE_SIZES = [15, 25, 50, 100];

/** أرقام الصفحات المعروضة، مع «...» لما الصفحات تبقى كتير. */
export const getPageNumbers = (current: number, total: number): (number | 'ellipsis')[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
};

interface TablePaginationProps {
  /** الصفحة الحالية بعد التأكد إنها جوه الحدود */
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  /** اسم الوحدة في «عرض 1–15 من أصل 612 شحنة» */
  itemLabel?: string;
  pageSizes?: number[];
}

/**
 * شريط التنقل بين صفحات أي جدول: عدّاد الصفوف، حجم الصفحة، وأزرار التنقل.
 * مفيش أي حالة جوه المكوّن — الصفحة الأب هي اللي بتملك `page` و`pageSize`.
 */
const TablePagination: React.FC<TablePaginationProps> = ({
  page, pageSize, totalItems, onPageChange, onPageSizeChange,
  itemLabel = 'عنصر', pageSizes = DEFAULT_PAGE_SIZES,
}) => {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);
  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <div className="p-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t bg-muted/10">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>
          عرض <span className="font-bold text-foreground font-mono-nums">{startItem}–{endItem}</span> من أصل{' '}
          <span className="font-bold text-foreground font-mono-nums">{totalItems}</span> {itemLabel}
        </span>
        <Select
          value={String(pageSize)}
          onValueChange={(val) => onPageSizeChange(Number(val))}
        >
          <SelectTrigger className="h-8 w-[90px] rounded-lg text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizes.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size} / صفحة
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost" size="sm" className="w-8 h-8 p-0 rounded-lg"
            disabled={page === 1} onClick={() => onPageChange(1)} title="الصفحة الأولى"
          >
            <ChevronsRight className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost" size="sm" className="w-8 h-8 p-0 rounded-lg"
            disabled={page === 1} onClick={() => onPageChange(Math.max(1, page - 1))} title="السابق"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>

          {pageNumbers.map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-muted-foreground select-none">
                ...
              </span>
            ) : (
              <Button
                key={item}
                variant={page === item ? 'default' : 'ghost'}
                size="sm"
                className="min-w-8 h-8 px-2 rounded-lg font-mono-nums text-xs"
                onClick={() => onPageChange(item)}
              >
                {item}
              </Button>
            )
          )}

          <Button
            variant="ghost" size="sm" className="w-8 h-8 p-0 rounded-lg"
            disabled={page === totalPages} onClick={() => onPageChange(Math.min(totalPages, page + 1))} title="التالي"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost" size="sm" className="w-8 h-8 p-0 rounded-lg"
            disabled={page === totalPages} onClick={() => onPageChange(totalPages)} title="الصفحة الأخيرة"
          >
            <ChevronsLeft className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default TablePagination;
