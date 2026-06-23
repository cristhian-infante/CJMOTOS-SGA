import { ColumnDef } from "@tanstack/react-table"

export const ColumnsDetailLPN = (): ColumnDef<any>[] => [
    {
        accessorKey: "producto.codigo_sku",
        header: "SKU / VIN",
        cell: ({ row }) => {
            const contenido = row.original
            const isVehicle = contenido.producto.es_vehiculo === 1
            if (isVehicle) {
                return (
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900 dark:text-white">
                            {contenido.unidad_fisica.nro_serie_chasis}
                        </span>
                    </div>
                )
            }
            return (
                <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-white">
                        {contenido.producto.codigo_sku}
                    </span>
                </div>
            )
        },
    },
    {
        accessorKey: "producto.nombre",
        header: "Producto",
        cell: ({ row }) => {
            const contenido = row.original
            return (
                <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-white">
                        {contenido.producto.nombre}
                    </span>
                </div>
            )
        },
    },
    {
        accessorKey: "producto.descripcion_corta",
        header: "Descripción",
        cell: ({ row }) => {
            const contenido = row.original
            return (
                <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-white">
                        {contenido.producto.descripcion_corta}
                    </span>
                </div>
            )
        },
    },
    {
        accessorKey: "cantidad",
        header: "Cantidad",
        cell: ({ row }) => {
            const contenido = row.original
            return (
                <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-white">
                        {contenido.cantidad}
                    </span>
                </div>
            )
        },
    },
]