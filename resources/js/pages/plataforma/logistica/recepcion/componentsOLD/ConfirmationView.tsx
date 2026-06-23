// components/ConfirmationView.tsx
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle2 } from 'lucide-react';
import { Producto } from '../types';

interface ConfirmationViewProps {
    cantidad: number;
    setCantidad: (value: number) => void;
    producto: Producto;
    onConfirm: () => void;
    onBack: () => void;
}

export const ConfirmationView = ({ cantidad, setCantidad, producto, onConfirm, onBack }: ConfirmationViewProps) => {
    const maxCantidad = producto.cantidad_pendiente;
    const cantidadesRapidas = [1, 10, 50, 100, maxCantidad];

    return (
        <div className="w-full space-y-6">
            <div className="rounded-[2rem] border bg-zinc-50 p-6 text-center dark:bg-zinc-800/50">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-500 text-white">
                    <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="font-black text-zinc-800 uppercase dark:text-white">{producto.nombre}</h3>
                <p className="mt-1 text-xs text-gray-500">Pendiente: {producto.cantidad_pendiente} unidades</p>
            </div>

            <div className="space-y-2 text-center">
                <p className="text-xs font-bold text-zinc-400 uppercase">Cantidad</p>
                <Input
                    type="number"
                    value={cantidad}
                    onChange={(e) => {
                        let val = parseInt(e.target.value) || 1;
                        if (val > maxCantidad) val = maxCantidad;
                        if (val < 1) val = 1;
                        setCantidad(val);
                    }}
                    min="1"
                    max={maxCantidad}
                    className="h-20 rounded-2xl border-2 border-blue-500 text-center text-5xl font-black"
                />
                
                <div className="flex flex-wrap gap-2 justify-center mt-2">
                    {cantidadesRapidas.map((val) => (
                        <button
                            key={val}
                            type="button"
                            onClick={() => setCantidad(val)}
                            className="px-3 py-1 text-sm rounded-full bg-gray-200 hover:bg-blue-500 hover:text-white transition"
                        >
                            {val === maxCantidad ? `Máx (${val})` : val}
                        </button>
                    ))}
                </div>
                
                <p className="text-xs text-gray-500 mt-2">Máximo: {maxCantidad} unidades</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-16 rounded-2xl font-bold uppercase" onClick={onBack}>
                    Atrás
                </Button>
                <Button className="h-16 rounded-2xl bg-blue-600 font-black text-white uppercase" onClick={onConfirm}>
                    Confirmar
                </Button>
            </div>
        </div>
    );
};