import {
    Package,
    Home,
    ScanText,
} from 'lucide-react';

import { LpnInfo, Ubicacion } from '../types/types';

interface Props {
    lpn: LpnInfo;
    ubicacionActual?: Ubicacion | null;
    onCambiarLpn: () => void;
}

export function LpnInfoCard({    
    lpn,
    ubicacionActual,
    onCambiarLpn,
}: Props) {
    return (
        <div className="mb-6 bg-gray-50 dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Package
                        size={20}
                        className="text-indigo-500"
                    />

                    <h2 className="text-lg font-semibold">
                        LPN seleccionado
                    </h2>
                </div>

                <button
                    type="button"
                    onClick={onCambiarLpn}
                    className="text-xs text-indigo-600 flex items-center gap-1"
                >
                    <ScanText size={12} />
                    Cambiar LPN
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                    <p className="text-xs text-gray-500">
                        Código LPN
                    </p>

                    <p className="font-mono text-sm font-medium">
                        {lpn.codigo_lpn}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-gray-500">
                        Tipo
                    </p>

                    <p className="text-sm font-medium">
                        {lpn.tipo_lpn}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-gray-500">
                        Sucursal
                    </p>

                    <p className="text-sm">
                        {lpn.sucursal_nombre}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-gray-500">
                        Estado
                    </p>

                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        {lpn.estado}
                    </span>
                </div>
            </div>

            {ubicacionActual && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-xs text-blue-600 flex items-center gap-2">
                        <Home size={14} />

                        Ubicación actual:

                        <span className="font-mono font-medium">
                            {ubicacionActual.codigo_barras}
                        </span>
                    </p>
                </div>
            )}
        </div>
    );
}