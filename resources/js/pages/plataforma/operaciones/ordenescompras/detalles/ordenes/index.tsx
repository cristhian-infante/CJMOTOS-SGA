import { useRef } from 'react';
import { DetalleCompraShow } from '../../types';
import { ESTADOS_RECEPCION_FINALIZADA } from './components/utils';
import CommandBar from './components/CommandBar';
import HeaderInfo from './components/HeaderInfo';
import ItemsTable from './components/ItemsTable';
import UnidadesFisicasSection from './components/UnidadesFisicasSection';
import LotesSection from './components/LotesSection';
import FormatoImpresionOC from '../../components/print/FormatoImpresionOC';

interface IndexDetalleCompraProps {
    detalleCompra: DetalleCompraShow;
}

export default function IndexDetalleCompra({ detalleCompra }: IndexDetalleCompraProps) {
    const printContainerRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        const printContent = printContainerRef.current?.querySelector('.print-format-container');
        if (!printContent) return;

        const printWindow = window.open('', '_blank', 'width=900,height=700');
        if (!printWindow) return;

        const content = printContent.cloneNode(true) as HTMLElement;

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Orden de Compra - ${detalleCompra.numero_orden}</title>
                <style>
                    @page { size: letter; margin: 15mm; }
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { font-family: 'Segoe UI', Arial, sans-serif; padding: 20px; background: white; }
                    .flex { display: flex; }
                    .justify-between { justify-content: space-between; }
                    .mb-6 { margin-bottom: 1.5rem; }
                    .text-xl { font-size: 1.25rem; }
                    .font-black { font-weight: 900; }
                    .text-right { text-align: right; }
                    .border { border: 1px solid #d1d5db; }
                    .border-2 { border-width: 2px; }
                    .border-b { border-bottom: 1px solid #d1d5db; }
                    .bg-gray-50 { background-color: #f9fafb; }
                    .bg-blue-800 { background-color: #1e40af; }
                    .text-white { color: white; }
                    .text-gray-900 { color: #111827; }
                    .text-gray-500 { color: #6b7280; }
                    .font-bold { font-weight: 700; }
                    .p-4 { padding: 1rem; }
                    .p-2 { padding: 0.5rem; }
                    .w-full { width: 100%; }
                    table { width: 100%; border-collapse: collapse; }
                    th, td { border: 1px solid #d1d5db; padding: 8px; }
                    th { background-color: #1e40af; color: white; }
                </style>
            </head>
            <body>${content.outerHTML}</body>
            </html>
        `);

        printWindow.document.close();
        printWindow.print();
        printWindow.onafterprint = () => printWindow.close();
    };

    // Determinar si mostrar sección de unidades físicas
    const showUnidadesFisicas = detalleCompra.unidades_fisicas &&
        detalleCompra.unidades_fisicas.length > 0 &&
        ESTADOS_RECEPCION_FINALIZADA.includes(detalleCompra.estado);

    return (
        <div className="space-y-6 antialiased w-full" ref={printContainerRef}>
            {/* Estilos de impresión */}
            <style dangerouslySetInnerHTML={{
                __html: `
                    @media print {
                        header, nav, .app-header, .sidebar, .breadcrumb,
                        [class*="breadcrumb"], .print\\:hidden {
                            display: none !important;
                        }
                        body { background: white !important; margin: 0; padding: 0; }
                        .print-format-container { display: block !important; margin: 0; padding: 20px; }
                    }
                `
            }} />

            <CommandBar
                numeroOrden={detalleCompra.numero_orden}
                onPrint={handlePrint}
            />

            <HeaderInfo detalleCompra={detalleCompra} />

            <ItemsTable detalleCompra={detalleCompra} />

            {/* <div className="print:hidden space-y-6">
                {showUnidadesFisicas && (

                    <UnidadesFisicasSection unidades={detalleCompra.unidades_fisicas} />
                )}

                <LotesSection detalleCompra={detalleCompra} />
            </div> */}

            {/* Formato de impresión oculto en web */}
            <div className="print-format-container">
                <FormatoImpresionOC detalleCompra={detalleCompra} />
            </div>
        </div>
    );
}