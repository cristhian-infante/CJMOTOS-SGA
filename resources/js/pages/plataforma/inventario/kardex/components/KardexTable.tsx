import { KardexColumns } from './KardexColumns';
import { KardexMovimiento } from '../types/types';
import { Skeleton } from '@/components/ui/skeleton';
import { DataTable } from '@/components/data-table';

interface Props {
    movimientos: KardexMovimiento[];
    isLoading: boolean;
}

export function KardexTable({ movimientos, isLoading }: Props) {
    const columns = KardexColumns();

    if (isLoading) {
        return (
            <div className="p-4 space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
            </div>
        );
    }

    return (
        <DataTable
            data={movimientos}
            columns={columns}
            searchPlaceholder="Buscar por producto..."
        />
    );
}