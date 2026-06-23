// components/ProductoSeleccionado.tsx
import { Button } from '@/components/ui/button';
import { Package } from 'lucide-react';
import { Producto } from '../types';

interface ProductoSeleccionadoProps {
    producto: Producto;
    onCambiar: () => void;
}

export const ProductoSeleccionado = ({ producto, onCambiar }: ProductoSeleccionadoProps) => (
    <div className="animate-in slide-in-from-top-2 mb-4 flex w-full items-center justify-between rounded-2xl bg-blue-600 p-4 text-white shadow-lg">
        <div className="flex items-center gap-3">
            <Package className="h-5 w-5 opacity-80" />
            <div>
                <p className="text-[10px] font-bold uppercase opacity-70">Producto:</p>
                <p className="text-lg font-black">{producto.nombre}</p>
                <p className="text-[10px] opacity-70">
                    {producto.es_vehiculo 
                        ? `VIN: ${producto.nro_serie_chasis}` 
                        : `Pendiente: ${producto.cantidad_pendiente} und.`}
                </p>
            </div>
        </div>
        <Button
            size="sm"
            variant="secondary"
            className="h-7 border-none bg-white/20 px-4 text-[10px] font-bold text-white uppercase"
            onClick={onCambiar}
        >
            Cambiar
        </Button>
    </div>
);