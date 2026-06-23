import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Truck } from 'lucide-react';

interface Transferencia {
    codigo_transferencia: string;
    origen: string;
    destino: string;
    estado: string;
    total_unidades: number;
    created_at: string;
    fecha_requerida: string | null;
}

interface TransferenciasPendientesTableProps {
    transferencias: Transferencia[];
    formatElapsedTime: (createdAt: string | null) => string;
    formatRemainingTime: (fechaRequerida: string | null) => string | null;
}

export default function TransferenciasPendientesTable({
    transferencias,
    formatElapsedTime,
    formatRemainingTime
}: TransferenciasPendientesTableProps) {
    return (
        <Card>
            <CardHeader className="px-4 md:px-6">
                <div className="flex flex-row items-center justify-between flex-wrap gap-2">
                    <div>
                        <CardTitle className="text-lg md:text-xl">Transferencias Pendientes</CardTitle>
                        <CardDescription>Envíos en curso y por procesar</CardDescription>
                    </div>
                    <Truck className="h-5 w-5 text-blue-500 shrink-0" />
                </div>
            </CardHeader>
            <CardContent className="px-2 md:px-6">
                {transferencias && transferencias.length > 0 ? (
                    <div className="overflow-x-auto">
                        <Table className="min-w-[600px] md:min-w-full">
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-xs md:text-sm">Código</TableHead>
                                    <TableHead className="text-xs md:text-sm">Origen → Destino</TableHead>
                                    <TableHead className="text-xs md:text-sm">Estado</TableHead>
                                    <TableHead className="text-xs md:text-sm text-center">Unidades</TableHead>
                                    <TableHead className="text-xs md:text-sm">Tiempo</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {transferencias.map((transferencia) => {
                                    let tiempoTexto = formatElapsedTime(transferencia.created_at);
                                    const tiempoRestante = formatRemainingTime(transferencia.fecha_requerida);
                                    if (tiempoRestante) {
                                        tiempoTexto += tiempoRestante;
                                    }

                                    return (
                                        <TableRow key={transferencia.codigo_transferencia}>
                                            <TableCell className="font-mono text-xs md:text-sm">
                                                {transferencia.codigo_transferencia}
                                            </TableCell>
                                            <TableCell className="text-xs md:text-sm">
                                                <span className="block md:hidden text-xs text-muted-foreground">
                                                    {transferencia.origen.split(' - ')[1]}
                                                </span>
                                                <span className="hidden md:block">
                                                    {transferencia.origen} → {transferencia.destino}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={
                                                    transferencia.estado === 'en_ruta'
                                                        ? 'default'
                                                        : transferencia.estado === 'en_picking'
                                                            ? 'secondary'
                                                            : 'outline'
                                                } className="text-[10px] md:text-xs">
                                                    {transferencia.estado === 'en_ruta'
                                                        ? 'En Ruta'
                                                        : transferencia.estado === 'en_picking'
                                                            ? 'En Picking'
                                                            : 'Pendiente'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-center text-xs md:text-sm">
                                                {transferencia.total_unidades}
                                            </TableCell>
                                            <TableCell className="text-[10px] md:text-sm text-muted-foreground max-w-[150px] md:max-w-none truncate">
                                                {tiempoTexto}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                ) : (
                    <div className="flex h-[200px] items-center justify-center">
                        <p className="text-center text-muted-foreground text-sm">✅ No hay transferencias pendientes</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}