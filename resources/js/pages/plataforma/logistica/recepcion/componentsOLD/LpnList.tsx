// components/LpnList.tsx
import { Lpn } from '../types';

interface LpnListProps {
    lpns: Lpn[];
}

export const LpnList = ({ lpns }: LpnListProps) => (
    <div className="w-full max-w-md">
        <p className="mb-1 text-xs text-gray-500">LPNs disponibles:</p>
        <div className="flex flex-wrap gap-1">
            {lpns.map((lpn) => (
                <span 
                    key={lpn.id} 
                    className={`rounded-full px-2 py-0.5 text-xs font-mono ${
                        lpn.estado === 'VACIO' 
                            ? 'bg-green-100 text-green-800' 
                            : lpn.tiene_vehiculos 
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                    }`}
                >
                    {lpn.codigo_lpn}
                </span>
            ))}
        </div>
    </div>
);