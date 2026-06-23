import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Store, Users } from 'lucide-react';

interface SucursalStatsCardsProps {
    totalSucursales: number;
    totalUsuarios: number;
    sucursalesActivas: number;
    sucursalPrincipal: string;
}

export function SucursalStatsCards({ 
    totalSucursales, 
    totalUsuarios, 
    sucursalesActivas, 
    sucursalPrincipal 
}: SucursalStatsCardsProps) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Sucursales</CardTitle>
                    <Store className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalSucursales}</div>
                    <CardDescription>Sedes registradas</CardDescription>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalUsuarios}</div>
                    <CardDescription>En todas las sucursales</CardDescription>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Sucursales Activas</CardTitle>
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{sucursalesActivas}</div>
                    <CardDescription>De {totalSucursales} totales</CardDescription>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Sede Principal</CardTitle>
                    <Store className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-lg font-semibold truncate">{sucursalPrincipal}</div>
                    <CardDescription>Casa matriz</CardDescription>
                </CardContent>
            </Card>
        </div>
    );
}