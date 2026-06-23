import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useVehicleColumns } from "./datatable/vehicle-columns";
import { useSpareColumns } from "./datatable/spare-columns";
import { DataTable } from "@/components/data-table";

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    producto: any;
    unidades: any[];
    titulo: string;
}

export default function StockSucursalDialog({
    open,
    onOpenChange,
    producto,
    unidades,
    titulo,
}: Props) {
    const vehicleColumns = useVehicleColumns();
    const spareColumns = useSpareColumns();

    const columns = producto.es_vehiculo ? vehicleColumns : spareColumns;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
                <DialogHeader className="px-6 pt-6 pb-4 border-b">
                    <DialogTitle className="flex items-center justify-between">
                        <span>{titulo}</span>
                        <span className="text-sm font-normal text-muted-foreground">
                            Total: {unidades.length} unidades
                        </span>
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-auto px-6 py-4">
                    <DataTable
                        columns={columns}
                        data={unidades}
                        searchPlaceholder={
                            producto.es_vehiculo
                                ? "Buscar por LPN, VIN, motor, color..."
                                : "Buscar por LPN, ubicación, lote..."
                        }
                        emptyMessage="No hay stock en esta sucursal"
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}