import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScanInputAuto } from '../scanner/ScanInputAuto';

export function LpnSearchCard() {
    const [codigoLpn, setCodigoLpn] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleConsultar = (codigo: string) => {
        if (!codigo.trim()) return;

        setIsLoading(true);
        
        router.post('/logistica/consultar-lpn/consultar', 
            { codigo_lpn: codigo.toUpperCase() },
            {
                onFinish: () => setIsLoading(false),
                onError: (errors) => {
                    console.error('Error:', errors);
                }
            }
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Consultar LPN</CardTitle>
            </CardHeader>
            <CardContent>
                <ScanInputAuto
                    onChange={setCodigoLpn}
                    onSubmit={handleConsultar}
                    placeholder="Ingrese o escanee el código LPN"
                    disabled={isLoading}
                />
            </CardContent>
        </Card>
    );
}