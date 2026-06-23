import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";
import { toast } from "sonner";

interface PrintBarcodesProps {
    contenedores: Array<{
        codigo_lpn: string;
        sucursal_nombre: string;
        tipo_lpn: string;
    }> | null;

    onPrintComplete?: () => void;
}

export const PrintBarcodes = ({
    contenedores,
    onPrintComplete,
}: PrintBarcodesProps) => {

    const printFrameRef =
        useRef<HTMLIFrameElement | null>(
            null
        );

    useEffect(() => {

        if (
            contenedores &&
            contenedores.length > 0
        ) {

            printBarcodes(
                contenedores
            );

            onPrintComplete?.();

        }

    }, [contenedores]);

    const printBarcodes = (
        items: Array<{
            codigo_lpn: string;
            sucursal_nombre: string;
            tipo_lpn: string;
        }>
    ) => {

        const iframe =
            document.createElement(
                "iframe"
            );

        iframe.style.position =
            "absolute";

        iframe.style.width = "0";

        iframe.style.height = "0";

        iframe.style.border = "none";

        document.body.appendChild(
            iframe
        );

        printFrameRef.current =
            iframe;

        const iframeDoc =
            iframe.contentWindow
                ?.document;

        if (!iframeDoc) {

            toast.error(
                "Error al preparar impresión"
            );

            return;

        }

        let html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Etiquetas LPN</title>

            <style>

                *{
                    margin:0;
                    padding:0;
                    box-sizing:border-box;
                }

                body{
                    font-family:Arial,sans-serif;
                    background:white;
                }

                @page{
                    size:portrait;
                    margin:0;
                }

                .pagina{
                    width:100%;
                    height:100vh;
                    display:flex;
                    justify-content:center;
                    align-items:center;
                    page-break-after:always;
                }

                .etiqueta{
                    width:90%;
                    max-width:450px;
                    border:1px solid #ddd;
                    border-radius:12px;
                    overflow:hidden;
                    background:white;
                }

                .header{
                    background:#1e3c72;
                    color:white;
                    padding:30px;
                    text-align:center;
                }

                .sucursal{
                    font-size:16px;
                    font-weight:600;
                    margin-bottom:10px;
                    text-transform:uppercase;
                }

                .tipo{
                    font-size:32px;
                    font-weight:bold;
                    letter-spacing:4px;
                }

                .contenido{
                    padding:30px;
                    text-align:center;
                }

                canvas{
                    display:block;
                    margin:auto;
                }

                .codigo{
                    margin-top:20px;
                    font-family:monospace;
                    font-size:20px;
                    font-weight:bold;
                    color:#1e3c72;
                }

                .footer{
                    padding:12px;
                    text-align:center;
                    background:#f5f5f5;
                    font-size:11px;
                    color:#666;
                }

            </style>
        </head>

        <body>
        `;

        items.forEach(
            (item, index) => {

                html += `
                <div class="pagina">

                    <div class="etiqueta">

                        <div class="header">

                            <div class="sucursal">
                                ${item.sucursal_nombre}
                            </div>

                            <div class="tipo">
                                ${item.tipo_lpn}
                            </div>

                        </div>

                        <div class="contenido">

                            <canvas
                                id="barcode-${index}">
                            </canvas>

                            <div class="codigo">
                                ${item.codigo_lpn}
                            </div>

                        </div>

                        <div class="footer">
                            Sistema de Gestión Logística
                        </div>

                    </div>

                </div>
                `;
            }
        );

        html += `
        </body>
        </html>
        `;

        iframeDoc.open();

        iframeDoc.write(html);

        iframeDoc.close();

        iframe.onload = () => {

            try {

                items.forEach(
                    (item, index) => {

                        const canvas =
                            iframeDoc.getElementById(
                                `barcode-${index}`
                            ) as HTMLCanvasElement;

                        if (!canvas)
                            return;

                        JsBarcode(
                            canvas,
                            item.codigo_lpn,
                            {
                                format:
                                    "CODE128",

                                width: 1.5,

                                height: 90,

                                margin: 10,

                                displayValue:
                                    false,
                            }
                        );
                    }
                );

                setTimeout(() => {

                    iframe.contentWindow?.focus();

                    iframe.contentWindow?.print();

                }, 300);

            } catch (error) {

                console.error(
                    error
                );

                toast.error(
                    "Error generando códigos de barras"
                );

            }
        };

        const cleanup = () => {

            setTimeout(() => {

                if (
                    printFrameRef.current &&
                    document.body.contains(
                        printFrameRef.current
                    )
                ) {

                    document.body.removeChild(
                        printFrameRef.current
                    );

                    printFrameRef.current =
                        null;

                }

            }, 1000);

        };

        iframe.contentWindow?.addEventListener(
            "afterprint",
            cleanup
        );

        setTimeout(
            cleanup,
            10000
        );
    };

    return null;
};