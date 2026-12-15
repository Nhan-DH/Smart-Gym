import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { EmptyState } from './EmptyState';

export interface DataTableColumn<TRow> {
  readonly id: string;
  readonly header: string;
  readonly cell: (row: TRow) => ReactNode;
  readonly align?: 'left' | 'right';
  readonly className?: string;
}

export interface DataTableProps<TRow> {
  readonly columns: readonly DataTableColumn<TRow>[];
  readonly data: readonly TRow[];
  readonly getRowKey: (row: TRow) => string;
  readonly caption?: string;
  readonly isLoading?: boolean;
  readonly emptyTitle?: string;
  readonly emptyDescription?: string;
  readonly emptyAction?: ReactNode;
  readonly className?: string;
}

export function DataTable<TRow>({
  columns,
  data,
  getRowKey,
  caption,
  isLoading = false,
  emptyTitle = 'Chưa có dữ liệu hiển thị',
  emptyDescription = 'Không có bản ghi nào khớp với bộ lọc hiện tại.',
  emptyAction,
  className,
}: DataTableProps<TRow>) {
  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          'overflow-hidden rounded-xl border border-border-default bg-surface',
          className,
        )}
      >
        <div className="border-b border-border-default bg-surface-muted px-4 py-3 text-xs font-medium text-slate-body">
          Đang tải bảng dữ liệu…
        </div>
        <div className="divide-y divide-border-default p-4">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex items-center gap-4 py-3">
              <div className="h-4 w-1/4 rounded bg-surface-muted" />
              <div className="h-4 w-1/3 rounded bg-surface-muted" />
              <div className="h-4 w-1/5 rounded bg-surface-muted" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-xl border border-border-default bg-surface',
        className,
      )}
    >
      <table className="w-full border-collapse text-left text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="border-b border-border-default bg-surface-muted">
          <tr>
            {columns.map((col) => (
              <th
                key={col.id}
                scope="col"
                className={cn(
                  'px-4 py-3 text-[13px] font-medium text-slate-body',
                  col.align === 'right' && 'text-right',
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-default">
          {data.map((row) => (
            <tr key={getRowKey(row)} className="hover:bg-canvas/70">
              {columns.map((col) => (
                <td
                  key={col.id}
                  className={cn(
                    'px-4 py-3 text-ink',
                    col.align === 'right' && 'text-right tabular-nums',
                    col.className,
                  )}
                >
                  {col.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
