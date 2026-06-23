import { useState } from 'react';
import { Truck } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { UnidadFisica } from '../../../types';


interface UnidadesFisicasSectionProps {
    unidades: UnidadFisica[];
    itemsPerPage?: number;
}

export default function UnidadesFisicasSection({
    unidades,
    itemsPerPage = 10
}: UnidadesFisicasSectionProps) {
    const [currentPage, setCurrentPage] = useState(1);

    if (!unidades || unidades.length === 0) return null;

    const totalPages = Math.ceil(unidades.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentUnidades = unidades.slice(startIndex, startIndex + itemsPerPage);

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const getColorClass = (color: string): string => {
        const colorMap: Record<string, string> = {
            negro: 'bg-gray-800',
            blanco: 'bg-gray-100',
            rojo: 'bg-red-500',
            azul: 'bg-blue-500',
            'gris mate': 'bg-gray-500',
            'cian cyber': 'bg-cyan-500',
            'azul racing': 'bg-blue-600',
            plateado: 'bg-gray-400',
            'naranja ktm': 'bg-orange-500',
        };
        return colorMap[color?.toLowerCase()] || 'bg-gray-400';
    };

    // Generar números de página para mostrar
    const getPageNumbers = () => {
        const pages: (number | string)[] = [];
        const maxVisible = 5;

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) pages.push(i);
                pages.push('...');
                pages.push(totalPages);
            } else if (currentPage >= totalPages - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
            } else {
                pages.push(1);
                pages.push('...');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
                pages.push('...');
                pages.push(totalPages);
            }
        }
        return pages;
    };

    return (
        <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50">
                <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-zinc-500" />
                    <h2 className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">
                        Unidades Físicas Registradas
                    </h2>
                </div>
                <span className="text-xs text-zinc-500 bg-white dark:bg-zinc-900 px-2 py-1 rounded-full border border-zinc-200 dark:border-zinc-800">
                    Total: {unidades.length} {unidades.length === 1 ? 'unidad' : 'unidades'}
                </span>
            </div>

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader className="bg-zinc-50/70 dark:bg-zinc-900/80">
                        <TableRow>
                            <TableHead className="font-bold text-zinc-500 w-12">#</TableHead>
                            <TableHead className="font-bold text-zinc-500">N° Serie / Chasis</TableHead>
                            <TableHead className="font-bold text-zinc-500">N° Motor</TableHead>
                            <TableHead className="font-bold text-zinc-500">Color</TableHead>
                            <TableHead className="font-bold text-zinc-500">Estado Stock</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {currentUnidades.map((unidad, index) => (
                            <TableRow key={unidad.id} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-900/20">
                                <TableCell className="text-zinc-500 text-sm font-mono">
                                    {startIndex + index + 1}
                                </TableCell>
                                <TableCell className="font-mono text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                    {unidad.nro_serie_chasis || 'N/A'}
                                </TableCell>
                                <TableCell className="font-mono text-sm text-zinc-600 dark:text-zinc-400">
                                    {unidad.nro_motor || 'N/A'}
                                </TableCell>
                                <TableCell>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span
                                            className={`w-3 h-3 rounded-full ring-1 ring-zinc-300 dark:ring-zinc-600 ${getColorClass(unidad.color_nombre || '')}`}
                                        />
                                        {unidad.color_nombre || 'N/A'}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <span className={`capitalize px-2 py-0.5 rounded-full text-xs font-medium ${unidad.estado_stock === 'disponible'
                                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                                        : unidad.estado_stock === 'vendido'
                                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                                            : unidad.estado_stock === 'separado'
                                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                                                : 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                                        }`}>
                                        {unidad.estado_stock || 'disponible'}
                                    </span>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Paginación con el componente UI */}
            {totalPages > 1 && (
                <div className="px-5 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/30">
                    <div className="flex justify-between items-center flex-wrap gap-2">
                        <div className="text-xs text-zinc-500">
                            Mostrando {startIndex + 1} - {Math.min(startIndex + itemsPerPage, unidades.length)} de {unidades.length} unidades
                        </div>
                        <Pagination>
                            <PaginationContent>
                                <PaginationItem>
                                    <PaginationPrevious
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                                    />
                                </PaginationItem>

                                {getPageNumbers().map((page, idx) => (
                                    page === '...' ? (
                                        <PaginationItem key={`dots-${idx}`}>
                                            <PaginationEllipsis />
                                        </PaginationItem>
                                    ) : (
                                        <PaginationItem key={page}>
                                            <PaginationLink
                                                isActive={currentPage === page}
                                                onClick={() => handlePageChange(page as number)}
                                                className="cursor-pointer"
                                            >
                                                {page}
                                            </PaginationLink>
                                        </PaginationItem>
                                    )
                                ))}

                                <PaginationItem>
                                    <PaginationNext
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                                    />
                                </PaginationItem>
                            </PaginationContent>
                        </Pagination>
                    </div>
                </div>
            )}
        </div>
    );
}