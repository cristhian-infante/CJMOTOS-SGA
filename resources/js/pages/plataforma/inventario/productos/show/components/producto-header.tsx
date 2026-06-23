// ProductoHeader.tsx
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Bike, Package, Layers, Tag } from "lucide-react";
import { ProductImage } from "./ui/product-image";

interface Props {
    producto: any;
}

export default function ProductoHeader({ producto }: Props) {
    return (
        <Card>
            <CardContent className="p-6">
                <div className="flex flex-col gap-6 md:flex-row">
                    <ProductImage producto={producto} size="xl" />

                    <div className="flex-1 min-w-0">
                        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                            {producto.nombre}
                        </h1>

                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge variant="outline" className="font-mono text-xs">
                                SKU: {producto.codigo_sku}
                            </Badge>
                            {producto.codigo_barras && (
                                <Badge variant="outline" className="font-mono text-xs">
                                    {producto.codigo_barras}
                                </Badge>
                            )}
                            <Badge variant="secondary" className="gap-1">
                                {producto.es_vehiculo ? (
                                    <>
                                        <Bike className="h-3 w-3" />
                                        Vehículo
                                    </>
                                ) : (
                                    <>
                                        <Package className="h-3 w-3" />
                                        Repuesto
                                    </>
                                )}
                            </Badge>
                        </div>

                        {producto.descripcion_corta && (
                            <p className="mt-4 text-sm text-muted-foreground line-clamp-2">
                                {producto.descripcion_corta}
                            </p>
                        )}

                        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Categoría
                                </p>
                                <div className="flex items-center gap-1.5">
                                    <Layers className="h-3.5 w-3.5 text-muted-foreground" />
                                    <p className="text-sm font-medium truncate">
                                        {producto.categoria?.nombre ?? "-"}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Marca
                                </p>
                                <div className="flex items-center gap-1.5">
                                    <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                                    <p className="text-sm font-medium truncate">
                                        {producto.marca?.nombre ?? "-"}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Unidad
                                </p>
                                <p className="text-sm font-medium">
                                    {producto.unidad_medida ?? "-"}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    IGV
                                </p>
                                <p className="text-sm font-medium">
                                    {producto.porcentaje_igv ?? 0}%
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}