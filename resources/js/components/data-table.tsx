import {
    ColumnDef,
    ExpandedState,
    SortingState,
    flexRender,
    getCoreRowModel,
    getExpandedRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    searchPlaceholder?: string;
    emptyMessage?: string;
    emptyIcon?: React.ComponentType<{ className?: string }>;
    renderSubComponent?: (props: { row: any }) => React.ReactNode;
}

export function DataTable<TData, TValue>({
    columns,
    data,
    searchPlaceholder,
    emptyMessage,
    emptyIcon: EmptyIcon,
    renderSubComponent,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = React.useState<string>('');
    const [expanded, setExpanded] = React.useState<ExpandedState>({});

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            globalFilter,
            expanded,
        },
        onExpandedChange: setExpanded,
        getSubRows: (row: any) => row.subRows,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onGlobalFilterChange: setGlobalFilter,
        getFilteredRowModel: getFilteredRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
    });

    return (
        <div className="w-full">
            <div className="flex items-center py-4">
                <Input
                    placeholder={searchPlaceholder || 'Buscar...'}
                    value={globalFilter ?? ''}
                    onChange={(event) => setGlobalFilter(event.target.value)}
                    className="max-w-sm border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
                />
            </div>

            <div className="overflow-hidden rounded-md border border-zinc-200 dark:border-zinc-800">
                <Table>
                    {/* Header: Visible solo en tablets y escritorio */}
                    <TableHeader className="hidden bg-zinc-50 md:table-header-group dark:bg-zinc-900/50">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="border-zinc-200 hover:bg-transparent dark:border-zinc-800">
                                {headerGroup.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        className="text-xs font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400"
                                    >
                                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>

                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <React.Fragment key={row.id}>
                                    {/* Fila Principal: Flex-col en móvil, table-row en escritorio */}
                                    <TableRow
                                        data-state={row.getIsSelected() && 'selected'}
                                        className={`flex flex-col border-b border-zinc-200 p-4 md:table-row md:border-none md:p-0 dark:border-zinc-800 ${
                                            row.getIsExpanded() ? 'bg-zinc-50/50 dark:bg-zinc-900/20' : ''
                                        }`}
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell
                                                key={cell.id}
                                                className="flex items-center justify-between border-none py-2 md:table-cell md:border-b md:py-4 dark:border-zinc-800"
                                            >
                                                {/* Label para vista móvil (Label a la izquierda) */}
                                                <span className="text-muted-foreground block text-[10px] font-bold uppercase md:hidden">
                                                    {typeof cell.column.columnDef.header === 'string' ? cell.column.columnDef.header : cell.column.id}
                                                </span>

                                                {/* Valor (Alineado a la derecha en móvil) */}
                                                <div className="text-right md:text-left">
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </div>
                                            </TableCell>
                                        ))}
                                    </TableRow>

                                    {/* Fila Expandida (Sub-componente) */}
                                    {row.getIsExpanded() && renderSubComponent && (
                                        <TableRow className="border-none bg-zinc-50/30 hover:bg-transparent dark:bg-zinc-900/40">
                                            <TableCell colSpan={columns.length} className="border-none p-0">
                                                {renderSubComponent({ row })}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </React.Fragment>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center">
                                    {EmptyIcon && <EmptyIcon className="text-muted-foreground mx-auto mb-2 h-12 w-12" />}
                                    <p className="text-zinc-500">{emptyMessage || `No se encontraron resultados.`}</p>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Paginación Adaptada */}
            <div className="flex items-center justify-between py-4">
                <div className="text-xs text-zinc-500">
                    Página {table.getState().pagination.pageIndex + 1} de {table.getPageCount()}
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        className="h-8 w-8 p-0"
                    >
                        {'<'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="h-8 w-8 p-0">
                        {'>'}
                    </Button>
                </div>
            </div>
        </div>
    );
}
