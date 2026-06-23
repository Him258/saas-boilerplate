import { useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
} from '@tanstack/react-table';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  ArrowUpDown, 
  Download,
  Trash2,
  Plus
} from 'lucide-react';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchPlaceholder?: string;
  searchColumnKey?: string;
  onAddClick?: () => void;
  onDeleteSelectedClick?: (selectedRows: TData[]) => void;
  exportFileName?: string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchPlaceholder = "Search records...",
  onAddClick,
  onDeleteSelectedClick,
  exportFileName
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [rowSelection, setRowSelection] = useState({});

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
      rowSelection,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows.map(row => row.original);

  const handleExport = () => {
    const headers = columns
      // @ts-ignore
      .map(col => col.header as string)
      .filter(header => typeof header === 'string' && header !== 'Select');

    const csvRows = [
      headers.join(','), // header row
      ...data.map(row => 
        columns
          // @ts-ignore
          .filter(col => col.header !== 'Select')
          // @ts-ignore
          .map(col => {
            const accessor = (col as any).accessorKey;
            // @ts-ignore
            const val = accessor ? row[accessor] : '';
            return `"${String(val).replace(/"/g, '""')}"`;
          })
          .join(',')
      )
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${exportFileName || 'data'}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Table Toolbar controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute inset-y-0 left-3 my-auto w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="w-full bg-[#0c0c0e] border border-[#18181b] rounded-xl py-2 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent transition"
          />
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
          {selectedRows.length > 0 && onDeleteSelectedClick && (
            <button
              onClick={() => {
                onDeleteSelectedClick(selectedRows);
                setRowSelection({});
              }}
              className="flex items-center space-x-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 text-sm font-semibold rounded-xl border border-red-500/25 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete ({selectedRows.length})</span>
            </button>
          )}

          <button
            onClick={handleExport}
            className="flex items-center space-x-2 bg-[#0c0c0e] hover:bg-[#18181b] text-zinc-300 hover:text-white px-4 py-2 text-sm font-semibold rounded-xl border border-[#18181b] transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          {onAddClick && (
            <button
              onClick={onAddClick}
              className="flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-4 py-2 text-sm font-semibold rounded-xl transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New</span>
            </button>
          )}
        </div>
      </div>

      {/* Actual Data Table Card */}
      <div className="bg-[#0c0c0e]/80 border border-[#18181b] rounded-2xl overflow-hidden shadow-lg shadow-black/25">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-[#18181b] bg-[#0c0c0e]">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono select-none"
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={`flex items-center space-x-2 ${
                            header.column.getCanSort() ? 'cursor-pointer hover:text-white' : ''
                          }`}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                          {header.column.getCanSort() && (
                            <ArrowUpDown className="w-3.5 h-3.5" />
                          )}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-[#18181b]/50">
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={`hover:bg-[#18181b]/20 transition ${
                    row.getIsSelected() ? 'bg-violet-500/5 hover:bg-violet-500/10' : ''
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-6 py-4 text-sm text-zinc-300">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center text-zinc-500 text-sm">
                    No results found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Card Footer */}
        <div className="border-t border-[#18181b] px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0c0c0e]/30">
          <div className="text-xs text-zinc-500 font-medium">
            Showing page {table.getState().pagination.pageIndex + 1} of{' '}
            {table.getPageCount() || 1} ({data.length} records total)
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="p-1.5 bg-[#0c0c0e] hover:bg-[#18181b] text-zinc-400 hover:text-white disabled:opacity-50 disabled:hover:bg-[#0c0c0e] disabled:hover:text-zinc-400 border border-[#18181b] rounded-lg transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="p-1.5 bg-[#0c0c0e] hover:bg-[#18181b] text-zinc-400 hover:text-white disabled:opacity-50 disabled:hover:bg-[#0c0c0e] disabled:hover:text-zinc-400 border border-[#18181b] rounded-lg transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
