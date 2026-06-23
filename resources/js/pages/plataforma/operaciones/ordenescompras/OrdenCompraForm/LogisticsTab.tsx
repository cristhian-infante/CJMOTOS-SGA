// components/OrdenCompraForm/LogisticsTab.tsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { OrdenCompraFormData } from '../types';


interface LogisticsTabProps {
    formData: OrdenCompraFormData;
    onChange: (field: keyof OrdenCompraFormData, value: any) => void;
    errors: Record<string, string>;
    isDisabled: boolean;
}

export default function LogisticsTab({ formData, onChange, errors, isDisabled }: LogisticsTabProps) {
    const isInternacional = formData.tipo_compra === 'internacional';

    if (!isInternacional) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <div className="text-center py-8 text-muted-foreground">
                        <p className="text-lg">🚢 Datos de logística internacional</p>
                        <p className="text-sm mt-1">Cambie el tipo de compra a "Importación Directa" para ver este panel</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Datos de Importación</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="incoterm">Incoterm</Label>
                        <Select
                            value={formData.incoterm}
                            onValueChange={(value) => onChange('incoterm', value as any)}
                            disabled={isDisabled}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar Incoterm" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="FOB">FOB (Free On Board)</SelectItem>
                                <SelectItem value="CIF">CIF (Cost, Insurance & Freight)</SelectItem>
                                <SelectItem value="EXW">EXW (Ex Works)</SelectItem>
                                <SelectItem value="FCA">FCA (Free Carrier)</SelectItem>
                                <SelectItem value="CPT">CPT (Carriage Paid To)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label htmlFor="lugar_incoterm">Lugar Incoterm</Label>
                        <Input
                            value={formData.lugar_incoterm}
                            onChange={(e) => onChange('lugar_incoterm', e.target.value)}
                            placeholder="Ej: Shanghai, China"
                            disabled={isDisabled}
                        />
                    </div>
                    <div>
                        <Label htmlFor="nro_bl">N° BL / Conocimiento de Embarque</Label>
                        <Input
                            value={formData.nro_bl}
                            onChange={(e) => onChange('nro_bl', e.target.value)}
                            placeholder="Bill of Lading"
                            disabled={isDisabled}
                        />
                    </div>
                    <div>
                        <Label htmlFor="nro_dua">N° DUA</Label>
                        <Input
                            value={formData.nro_dua}
                            onChange={(e) => onChange('nro_dua', e.target.value)}
                            placeholder="Declaración Única Aduanera"
                            disabled={isDisabled}
                        />
                    </div>
                </div>
                <div className="mt-4 p-3 bg-muted rounded-lg text-sm">
                    <strong>📌 Documentos requeridos:</strong> Factura Comercial, Lista de Empaque, BL, Certificado de Origen, DUA
                </div>
            </CardContent>
        </Card>
    );
}