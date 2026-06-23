// resources/js/components/inventario/unidades-fisicas/components/UnidadesTable.tsx

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/data-table';
import { UnidadesFisicas } from '../types/unidades-fisicas';
import { ColumnDef } from '@tanstack/react-table';

interface UnidadesTableProps {
    unidades_fisicas: UnidadesFisicas[];
    columns: ColumnDef<UnidadesFisicas>[];
}

export function UnidadesTable({ unidades_fisicas, columns }: UnidadesTableProps) {
    return (
        <Card className="flex-1 overflow-hidden border shadow-sm">
            <CardHeader className="border-b">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle>Listado de Unidades</CardTitle>
                        <p className="mt-1 text-sm text-zinc-500">
                            Total de unidades registradas: {unidades_fisicas.length}
                        </p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-4">
                <DataTable
                    columns={columns}
                    data={unidades_fisicas}
                    searchPlaceholder="Buscar por chasis, motor, producto..."
                />
            </CardContent>
        </Card>
    );
}