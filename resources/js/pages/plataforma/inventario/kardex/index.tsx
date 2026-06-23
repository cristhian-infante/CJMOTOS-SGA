import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { KardexFilters } from './components/KardexFilters';
import { KardexTable } from './components/KardexTable';
import { useKardexFilters } from './components/useKardexFilters';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Inventario', href: '#' },
    { title: 'Kardex', href: route('kardex.index') },
];

export default function Kardex() {
    const {
        filters,
        kardexData,
        productos,
        sucursales,
        isLoading,
        applyFilters,
        resetFilters,
        setFilter,
        exportToExcel,
        printKardex,
    } = useKardexFilters();

    const hasData = kardexData?.data?.length > 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kardex - Control de Inventario" />
            
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {/* Filtros */}
                <KardexFilters
                    filters={filters}
                    productos={productos}
                    sucursales={sucursales}
                    onFilterChange={setFilter}
                    onApply={applyFilters}
                    onReset={resetFilters}
                    onExport={exportToExcel}
                    onPrint={printKardex}
                    isLoading={isLoading}
                />

                {/* Tabla de movimientos */}
                <Card>
                    <CardContent className="p-0">
                        {hasData ? (
                            <KardexTable 
                                movimientos={kardexData.data}
                                isLoading={isLoading}
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <p className="text-sm text-muted-foreground">
                                    No se encontraron movimientos
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}