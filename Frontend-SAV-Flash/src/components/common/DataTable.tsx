import { ReactNode } from 'react';

interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string | number;
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
  loading?: boolean;
}

const DataTable = <T extends Record<string, any>>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  emptyMessage = 'Aucune donnée disponible',
  loading = false,
}: DataTableProps<T>) => {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-accent-200/50 bg-gradient-to-br from-white via-white to-accent-50/30 shadow-xl hover:shadow-2xl hover:shadow-accent-500/15 transition-all duration-500 backdrop-blur-sm">
        <div className="animate-pulse">
          <div className="border-b border-accent-200/40 bg-gradient-to-r from-accent-50/20 to-transparent px-6 py-5">
            <div className="flex gap-4">
              {columns.map((_, index) => (
                <div key={index} className="h-4 flex-1 rounded bg-accent-200/50" />
              ))}
            </div>
          </div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="border-b border-accent-100/50 px-6 py-6">
              <div className="flex gap-4">
                {columns.map((_, index) => (
                  <div key={index} className="h-4 flex-1 rounded bg-accent-100/30" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="overflow-hidden rounded-2xl border border-accent-200/50 bg-gradient-to-br from-white via-white to-accent-50/30 shadow-xl hover:shadow-2xl hover:shadow-accent-500/15 transition-all duration-500 backdrop-blur-sm">
        <div className="flex flex-col items-center justify-center py-20 px-6">
          <div className="relative mb-6">
            <svg
              className="h-20 w-20 text-accent-400/60 group-hover:text-accent-500 transition-colors duration-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <div className="absolute inset-0 bg-accent-500/10 rounded-full blur-xl"></div>
          </div>
          <p className="text-lg font-semibold text-accent-700 mb-2">{emptyMessage}</p>
          <p className="text-sm text-accent-500/80">Aucune donnée à afficher pour le moment</p>
        </div>
      </div>
    );
  }

  return (
    <div className="group overflow-hidden rounded-2xl border border-accent-200/50 bg-gradient-to-br from-white via-white to-accent-50/30 shadow-xl hover:shadow-2xl hover:shadow-accent-500/15 transition-all duration-500 hover:-translate-y-1 backdrop-blur-sm">
      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gradient-to-r from-accent-100/60 via-accent-50/40 to-accent-100/60 text-left border-b border-accent-200/60 backdrop-blur-sm">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-8 py-5 font-bold text-sm text-accent-800 uppercase tracking-wide ${column.className || ''}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr
                key={keyExtractor(item)}
                onClick={() => onRowClick?.(item)}
                className={`border-b border-accent-100/50 hover:bg-gradient-to-r hover:from-accent-50/40 hover:to-accent-100/30 hover:shadow-md hover:shadow-accent-500/10 transition-all duration-300 group/row ${
                  onRowClick ? 'cursor-pointer' : ''
                } ${index % 2 === 0 ? 'bg-white/80' : 'bg-accent-50/20'}`}
              >
                {columns.map((column) => (
                  <td key={column.key} className={`px-8 py-5 text-sm text-accent-700 group-hover/row:text-accent-800 font-medium transition-colors duration-300 ${column.className || ''}`}>
                    {column.render
                      ? column.render(item)
                      : (item[column.key] as ReactNode)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
