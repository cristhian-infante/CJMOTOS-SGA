import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users } from 'lucide-react';

export interface SucursalCard {
    id: number;
    codigo: string;
    nombre: string;
    ciudad: string;
    users_count: number;
    esta_activo: boolean;
    es_principal: boolean;
}

interface SucursalCardsProps {
    sucursales: SucursalCard[];
}

export function SucursalCards({ sucursales }: SucursalCardsProps) {
    // Calcular el total de usuarios
    const totalUsuarios = sucursales.reduce((total, sucursal) => total + (sucursal.users_count || 0), 0);

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sucursales.map((sucursal) => (
                <Card key={sucursal.id} className="relative overflow-hidden transition-all hover:shadow-lg">
                    <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <CardTitle className="text-lg font-semibold line-clamp-1">
                                    {sucursal.nombre}
                                </CardTitle>
                                <CardDescription className="flex items-center gap-2 mt-1">
                                    <Building2 className="h-3 w-3" />
                                    {sucursal.codigo} - {sucursal.ciudad}
                                </CardDescription>
                            </div>
                            {!sucursal.esta_activo && (
                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                                    Inactivo
                                </span>
                            )}
                            {sucursal.es_principal && (
                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                                    Principal
                                </span>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                                    <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Usuarios asignados</p>
                                    <p className="text-2xl font-bold">
                                        {sucursal.users_count || 0}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-muted-foreground">% del total</p>
                                <p className="text-sm font-semibold">
                                    {totalUsuarios > 0 
                                        ? Math.round(((sucursal.users_count || 0) / totalUsuarios) * 100)
                                        : 0}%
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}