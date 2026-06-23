import { Card, CardContent } from '@/components/ui/card';
import { Building2, MapPin } from 'lucide-react';

interface InfoProveedorSucursalProps {
    proveedor: { razon_social: string; ruc: string; direccion: string };
    sucursal: { nombre: string; direccion: string; telefono: string };
}

export default function InfoProveedorSucursal({ proveedor, sucursal }: InfoProveedorSucursalProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-l-4 border-l-primary shadow-sm">
                <CardContent className="p-4 flex gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg h-fit">
                        <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Proveedor</p>
                        <p className="font-medium mt-1">{proveedor?.razon_social || 'N/A'}</p>
                        <p className="text-sm text-muted-foreground">RUC: {proveedor?.ruc || 'N/A'}</p>
                        <p className="text-sm text-muted-foreground">{proveedor?.direccion || 'N/A'}</p>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-l-4 border-l-primary shadow-sm">
                <CardContent className="p-4 flex gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg h-fit">
                        <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Sucursal Destino</p>
                        <p className="font-medium mt-1">{sucursal?.nombre || 'N/A'}</p>
                        <p className="text-sm text-muted-foreground">{sucursal?.direccion || 'N/A'}</p>
                        <p className="text-sm text-muted-foreground">Tel: {sucursal?.telefono || 'N/A'}</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}