import React from 'react';
import { empresaConfig } from '@/config/empresa';
import { DetalleCompraShow } from '../../types/compras';

interface FormatoImpresionOCProps {
    detalleCompra: DetalleCompraShow;
}

export default function FormatoImpresionOC({ detalleCompra }: FormatoImpresionOCProps) {
    const lineas = detalleCompra.compra_detalles || [];
    const unidadesFisicas = detalleCompra.unidades_fisicas || [];

    // Cálculos financieros
    const subtotalCalculado = lineas.reduce((acc: number, item: any) => {
        return acc + parseFloat(item.subtotal || '0');
    }, 0);

    const igv = subtotalCalculado * 0.18;
    const totalGeneral = parseFloat(detalleCompra.total || '0');

    // Valores de importación
    const seguro = parseFloat(detalleCompra.seguro || '0');
    const gastosAduana = parseFloat(detalleCompra.gastos_aduana || '0');
    const gastosEnvio = parseFloat(detalleCompra.gastos_envio || '0');
    const impuestos = parseFloat(detalleCompra.impuestos || '0');

    // Valor FOB o CIF según corresponda
    const valorFOB = subtotalCalculado;
    const valorCIF = subtotalCalculado + seguro + gastosEnvio;

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
    };

    const formatDate = (dateString: string | null | undefined): string => {
        // Manejo seguro de null, undefined y string vacío
        if (dateString == null || dateString === '') return '------';

        try {
            const date = new Date(dateString);
            // Validar si es una fecha válida
            if (isNaN(date.getTime())) return '------';

            return date.toLocaleDateString('es-PE', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch {
            return '------';
        }
    };

    return (
        <div className="hidden print:block w-full text-slate-900 bg-white p-6 text-[11px] font-sans leading-relaxed">
            <style dangerouslySetInnerHTML={{
                __html: `
                    @page {
                        size: letter;
                        margin: 15mm 12mm;
                    }
                    @media print {
                        body {
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                            background: white !important;
                            color: #0f172a !important;
                        }
                        table tr {
                            page-break-inside: avoid !important;
                            break-inside: avoid !important;
                        }
                        .salto-pagina-obligatorio {
                            page-break-before: always !important;
                            break-before: page !important;
                        }
                        .pagina-flex {
                            display: flex !important;
                            flex-direction: column !important;
                            min-height: 100vh !important;
                        }
                        .firmas-al-fondo {
                            margin-top: auto !important;
                        }
                    }
                `
            }} />

            {/* =========================================================================
                HOJA 1: CUERPO PRINCIPAL DE LA ORDEN DE COMPRA
               ========================================================================= */}
            <div className="w-full">
                {/* ENCABEZADO CORPORATIVO CON LOGO */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', width: '100%', fontFamily: 'sans-serif' }}>
                        <div style={{ textAlign: 'left' }}>
                            <h1 style={{ margin: '0 0 2px 0', fontSize: '24px', fontWeight: '700', color: '#000000', letterSpacing: '-0.02em' }}>
                                {empresaConfig.nombre || '[NOMBRE DE TU EMPRESA S.A.C]'}
                            </h1>
                            <p style={{ margin: '0 0 12px 0', fontSize: '11px', color: '#6b7280', fontStyle: 'italic' }}>
                                {empresaConfig.slogan || 'Logística y Distribución Automotriz'}
                            </p>
                            <div style={{ fontSize: '10.5px', color: '#4b5563', lineHeight: '1.4' }}>
                                <p style={{ margin: 0 }}>Av. Industrial Nro. 456 - Zona Industrial</p>
                                <p style={{ margin: 0 }}>Piura, Piura, Perú</p>
                                <p style={{ margin: 0 }}>Central Telefónica: (073) 555-1234</p>
                                <p style={{ margin: 0 }}>R.U.C. Nº 20123456789</p>
                            </div>
                        </div>

                        <div style={{
                            border: '1.5px solid #1e3a8a',
                            borderRadius: '0px',
                            padding: '16px 20px',
                            backgroundColor: '#f8fafc',
                            minWidth: '260px',
                            textAlign: 'left',
                            boxSizing: 'border-box'
                        }}>
                            <h2 style={{
                                margin: '0 0 8px 0',
                                fontFamily: 'Georgia, serif',
                                fontStyle: 'italic',
                                fontWeight: '700',
                                fontSize: '18px',
                                color: '#1e3a8a',
                                textAlign: 'center'
                            }}>
                                Orden de Compra
                            </h2>
                            <div style={{ fontSize: '10.5px', color: '#1f2937', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                <p style={{ margin: 0, fontWeight: '700' }}>
                                    N° ORDEN: <span style={{ color: '#ef4444', fontFamily: 'monospace', marginLeft: '4px' }}>{detalleCompra.numero_orden || 'OC-2025-01-02'}</span>
                                </p>
                                <p style={{ margin: 0 }}>
                                    <span style={{ fontWeight: '700', color: '#374151' }}>Estado:</span> {detalleCompra.estado?.replace(/_/g, ' ').toUpperCase() || 'COMPLETADO'}
                                </p>
                                <p style={{ margin: 0 }}>
                                    <span style={{ fontWeight: '700', color: '#374151' }}>Condición:</span> {detalleCompra.tipo_compra?.replace('_', ' ').toUpperCase() || 'IMPORTACIÓN DIRECTA'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div style={{ width: '100%', borderBottom: '1px solid #e5e7eb', paddingBottom: '6px', marginBottom: '16px', textAlign: 'left', fontFamily: 'sans-serif' }} />
                </div>

                {/* INFORMACIÓN DE PARTES */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px', width: '100%', fontFamily: 'sans-serif' }}>
                    <div style={{ border: '1px solid #d1d5db', borderRadius: '0px', overflow: 'hidden', backgroundColor: '#ffffff', textAlign: 'left' }}>
                        <div style={{ backgroundColor: '#f3f4f6', padding: '6px 12px', borderBottom: '1px solid #d1d5db' }}>
                            <h3 style={{ margin: 0, fontWeight: '700', color: '#1f2937', fontSize: '10px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                                PROVEEDOR / EMISOR
                            </h3>
                        </div>
                        <div style={{ padding: '12px', minHeight: '65px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <p style={{ margin: 0, fontWeight: '700', fontSize: '11px', color: '#000000', textTransform: 'uppercase' }}>
                                {detalleCompra.proveedor?.razon_social || 'CHINA MOTORPARTS INTERNATIONAL LTD'}
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: '#6b7280' }}>
                                R.U.C.: <span style={{ color: '#1f2937' }}>{detalleCompra.proveedor?.ruc || '20345678901'}</span>
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: '#4b5563' }}>
                                Dirección: <span style={{ color: '#1f2937' }}>{detalleCompra.proveedor?.direccion || 'No. 888, Longhua Road, Shanghai, China'}</span>
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: '#4b5563' }}>
                                Teléfono: <span style={{ color: '#1f2937' }}>{detalleCompra.proveedor?.telefono || '+86 13800138000'}</span>
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: '#4b5563' }}>
                                Correo: <span style={{ color: '#1f2937' }}>{detalleCompra.proveedor?.correo || 'ventas@chinamotorparts.com'}</span>
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: '#4b5563' }}>
                                Web: <span style={{ color: '#1f2937' }}>{detalleCompra.proveedor?.web || 'www.chinamotorparts.com'}</span>
                            </p>
                        </div>
                    </div>

                    <div style={{ border: '1px solid #d1d5db', borderRadius: '0px', overflow: 'hidden', backgroundColor: '#ffffff', textAlign: 'left' }}>
                        <div style={{ backgroundColor: '#f3f4f6', padding: '6px 12px', borderBottom: '1px solid #d1d5db' }}>
                            <h3 style={{ margin: 0, fontWeight: '700', color: '#1f2937', fontSize: '10px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                                ENVIAR A / CONSIGNATARIO
                            </h3>
                        </div>
                        <div style={{ padding: '12px', minHeight: '65px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <p style={{ margin: 0, fontWeight: '700', fontSize: '11px', color: '#000000', textTransform: 'uppercase' }}>
                                {detalleCompra.sucursal_destino?.nombre || 'CJ MOTOS - CASA CENTRAL'}
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: '#6b7280' }}>
                                R.U.C.: <span style={{ color: '#1f2937' }}>{detalleCompra.sucursal_destino?.ruc || '20521394183'}</span>
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: '#4b5563' }}>
                                Dirección: <span style={{ color: '#1f2937' }}>{detalleCompra.sucursal_destino?.direccion || 'Av. Javier Prado Este 1840, Lima'}</span>
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: '#4b5563' }}>
                                Teléfono: <span style={{ color: '#1f2937' }}>{detalleCompra.sucursal_destino?.telefono || '01 2345678'}</span>
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: '#4b5563' }}>
                                Correo: <span style={{ color: '#1f2937' }}>{detalleCompra.sucursal_destino?.email_contacto || 'cj.motos@cjmotos.com'}</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* INFORMACIÓN DE IMPORTACIÓN (solo si es internacional) */}
                {detalleCompra.tipo_compra === 'internacional' && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: '12px',
                        marginBottom: '16px',
                        padding: '12px',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        fontSize: '9.5px'
                    }}>
                        <div>
                            <p style={{ margin: 0, fontWeight: '700', color: '#475569' }}>Incoterm:</p>
                            <p style={{ margin: 0, fontWeight: '600' }}>{detalleCompra.incoterm || 'FOB'}</p>
                            {detalleCompra.lugar_incoterm && (
                                <p style={{ margin: 0, fontSize: '8px', color: '#64748b' }}>{detalleCompra.lugar_incoterm}</p>
                            )}
                        </div>
                        <div>
                            <p style={{ margin: 0, fontWeight: '700', color: '#475569' }}>N° BL / Guía:</p>
                            <p style={{ margin: 0, fontFamily: 'monospace', fontSize: '10px' }}>{detalleCompra.nro_bl || '------'}</p>
                        </div>
                        <div>
                            <p style={{ margin: 0, fontWeight: '700', color: '#475569' }}>N° DUA:</p>
                            <p style={{ margin: 0, fontFamily: 'monospace', fontSize: '10px' }}>{detalleCompra.nro_dua || '------'}</p>
                        </div>
                        <div>
                            <p style={{ margin: 0, fontWeight: '700', color: '#475569' }}>Moneda / TC:</p>
                            <p style={{ margin: 0 }}>{detalleCompra.moneda} / {detalleCompra.tipo_cambio}</p>
                        </div>
                    </div>
                )}

                {/* TABLA DE FECHAS */}
                <table style={{ width: '100%', textAlign: 'center', borderCollapse: 'collapse', border: '1px solid #1e3a8a', marginBottom: '16px', fontFamily: 'sans-serif', fontSize: '10px' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#1e3a8a', color: '#ffffff', fontWeight: '700', textTransform: 'uppercase', fontSize: '9px', letterSpacing: '0.05em' }}>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 8px' }}>Fecha Emisión</th>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 8px' }}>Gestor Solicitante</th>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 8px' }}>Entrega Estimada</th>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 8px' }}>Recepción en Almacén</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style={{ backgroundColor: '#ffffff', color: '#000000' }}>
                            <td style={{ border: '1px solid #d1d5db', padding: '8px 4px' }}>
                                {formatDate(detalleCompra.fecha_compra)}
                            </td>
                            <td style={{ border: '1px solid #d1d5db', padding: '8px 4px' }}>
                                {detalleCompra.creado_por?.nombres || 'Cristhian'} {detalleCompra.creado_por?.apellidos || 'Infante Bure'}
                            </td>
                            <td style={{ border: '1px solid #d1d5db', padding: '8px 4px' }}>
                                {formatDate(detalleCompra.fecha_llegada_estimada)}
                            </td>
                            <td style={{ border: '1px solid #d1d5db', padding: '8px 4px' }}>
                                {formatDate(detalleCompra.fecha_llegada_real)}
                            </td>
                        </tr>
                    </tbody>
                </table>

                {/* TABLA DE PRODUCTOS */}
                <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', border: '1px solid #1e3a8a', marginBottom: '16px', fontFamily: 'sans-serif', fontSize: '10px' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#1e3a8a', color: '#ffffff', fontWeight: '700', textTransform: 'uppercase', fontSize: '9px', letterSpacing: '0.05em', textAlign: 'center' }}>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 8px', width: '50px' }}>Cant.</th>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 8px', width: '80px' }}>SKU / Ítem</th>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 12px', textAlign: 'left' }}>Descripción del Producto</th>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 8px', width: '70px', textAlign: 'right' }}>P. Unitario</th>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 8px', width: '60px', textAlign: 'right' }}>Dscto.</th>
                            <th style={{ border: '1px solid #1e3a8a', padding: '6px 8px', width: '100px', textAlign: 'right' }}>Total Neto</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lineas.length > 0 ? (
                            lineas.map((item: any, idx: number) => (
                                <tr key={idx} style={{ color: '#000000', backgroundColor: '#ffffff' }}>
                                    <td style={{ border: '1px solid #d1d5db', padding: '8px', textAlign: 'center' }}>
                                        {item.cantidad_pedida}
                                    </td>
                                    <td style={{ border: '1px solid #d1d5db', padding: '8px', textAlign: 'center', color: '#4b5563' }}>
                                        {item.producto?.codigo_sku || '---'}
                                    </td>
                                    <td style={{ border: '1px solid #d1d5db', padding: '8px 12px', textTransform: 'uppercase' }}>
                                        {item.producto?.nombre}
                                    </td>
                                    <td style={{ border: '1px solid #d1d5db', padding: '8px', textAlign: 'right' }}>
                                        {formatCurrency(Number(item.precio_unitario))}
                                    </td>
                                    <td style={{ border: '1px solid #d1d5db', padding: '8px', textAlign: 'right' }}>
                                        {formatCurrency(Number(item.descuento || 0))}
                                    </td>
                                    <td style={{ border: '1px solid #d1d5db', padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>
                                        {formatCurrency(Number(item.subtotal))}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} style={{ textAlign: 'center', padding: '20px', color: '#9ca3af' }}>
                                    No hay productos registrados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* DESGLOSE DE COSTOS Y TOTALES */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '24px', marginTop: '16px', fontFamily: 'sans-serif' }}>
                    <div style={{ width: '55%', fontSize: '9.5px', color: '#4b5563', lineHeight: '1.4', textAlign: 'left' }}>
                        <p style={{ margin: '0 0 6px 0', fontWeight: '700', color: '#000000', textTransform: 'uppercase' }}>Instrucciones de Compra e Internamiento:</p>
                        <p style={{ margin: '0 0 4px 0' }}>1. Emitir la factura electrónica correspondiente detallando el número de esta O/C.</p>
                        <p style={{ margin: '0 0 4px 0' }}>2. Las unidades motorizadas deberán ingresar acompañadas de su respectivo Certificado de Fabricación o Ficha Técnica.</p>
                        <p style={{ margin: 0 }}>3. Cualquier discrepancia en costos o fechas límite deberá ser notificada al gestor antes del embarque de mercadería.</p>

                        {/* Información adicional de la orden */}
                        {detalleCompra.observaciones && (
                            <div style={{ marginTop: '12px', padding: '8px', backgroundColor: '#fef3c7', borderLeft: '3px solid #f59e0b' }}>
                                <p style={{ margin: 0, fontWeight: '700', fontSize: '8px', color: '#92400e' }}>OBSERVACIONES:</p>
                                <p style={{ margin: 0, fontSize: '8px', color: '#78350f' }}>{detalleCompra.observaciones}</p>
                            </div>
                        )}
                    </div>

                    <div style={{ width: '40%' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px', border: '1px solid #d1d5db' }}>
                            <tbody>
                                <tr>
                                    <td style={{ padding: '5px 10px', fontWeight: '700', color: '#1f2937', backgroundColor: '#f9fafb', textAlign: 'right' }}>SUBTOTAL</td>
                                    <td style={{ borderLeft: '1px solid #d1d5db', padding: '5px 10px', textAlign: 'right', color: '#1f2937' }}>
                                        {formatCurrency(subtotalCalculado)}
                                    </td>
                                </tr>
                                <tr>
                                    <td style={{ padding: '5px 10px', fontWeight: '700', color: '#1f2937', backgroundColor: '#f9fafb', textAlign: 'right' }}>I.G.V. (18%)</td>
                                    <td style={{ borderLeft: '1px solid #d1d5db', padding: '5px 10px', textAlign: 'right', color: '#1f2937' }}>
                                        {formatCurrency(igv)}
                                    </td>
                                </tr>
                                {detalleCompra.tipo_compra === 'internacional' && (
                                    <>
                                        <tr>
                                            <td style={{ padding: '5px 10px', fontWeight: '700', color: '#1f2937', backgroundColor: '#f9fafb', textAlign: 'right' }}>GASTOS DE ENVÍO</td>
                                            <td style={{ borderLeft: '1px solid #d1d5db', padding: '5px 10px', textAlign: 'right', color: '#1f2937' }}>
                                                {formatCurrency(gastosEnvio)}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '5px 10px', fontWeight: '700', color: '#1f2937', backgroundColor: '#f9fafb', textAlign: 'right' }}>SEGURO</td>
                                            <td style={{ borderLeft: '1px solid #d1d5db', padding: '5px 10px', textAlign: 'right', color: '#1f2937' }}>
                                                {formatCurrency(seguro)}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '5px 10px', fontWeight: '700', color: '#1f2937', backgroundColor: '#f9fafb', textAlign: 'right' }}>GASTOS DE ADUANA</td>
                                            <td style={{ borderLeft: '1px solid #d1d5db', padding: '5px 10px', textAlign: 'right', color: '#1f2937' }}>
                                                {formatCurrency(gastosAduana)}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '5px 10px', fontWeight: '700', color: '#1f2937', backgroundColor: '#f9fafb', textAlign: 'right' }}>IMP. ADICIONALES</td>
                                            <td style={{ borderLeft: '1px solid #d1d5db', padding: '5px 10px', textAlign: 'right', color: '#1f2937' }}>
                                                {formatCurrency(impuestos)}
                                            </td>
                                        </tr>
                                    </>
                                )}
                                <tr style={{ borderTop: '2px solid #000000', borderBottom: '3px double #000000', fontWeight: '700', fontSize: '11px' }}>
                                    <td style={{ padding: '7px 10px', color: '#000000', backgroundColor: '#ffffff', textAlign: 'right' }}>TOTAL GENERAL</td>
                                    <td style={{ borderLeft: '1px solid #d1d5db', padding: '7px 10px', textAlign: 'right', color: '#000000', backgroundColor: '#ffffff', fontWeight: '800' }}>
                                        {formatCurrency(totalGeneral)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        {/* Información de pago */}
                        {detalleCompra.metodo_pago && (
                            <div style={{ marginTop: '8px', fontSize: '8px', textAlign: 'right', color: '#6b7280' }}>
                                Método de Pago: {detalleCompra.metodo_pago.nombre}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* =========================================================================
                HOJA 2: SECCIÓN ANEXO TÉCNICO CON UNIDADES FÍSICAS
               ========================================================================= */}
            {(detalleCompra.estado === 'recibido' || unidadesFisicas.length > 0) && (
                <div className="salto-pagina-obligatorio">
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: 'calc(100vh - 30mm)',
                        width: '100%'
                    }}>
                        <div>
                            <h3 style={{
                                margin: '0 0 12px 0',
                                fontSize: '13px',
                                fontWeight: '700',
                                color: '#1e3a8a',
                                letterSpacing: '0.02em',
                                textTransform: 'uppercase',
                                borderBottom: '2px solid #1e3a8a',
                                paddingBottom: '6px'
                            }}>
                                Anexo Técnico: Control e Identificación de Números de Serie / Chasis Recibidos
                            </h3>

                            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #d1d5db', fontSize: '10px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#333333', color: '#ffffff', fontWeight: '700', textTransform: 'uppercase', fontSize: '9px' }}>
                                        <th style={{ border: '1px solid #d1d5db', padding: '8px 4px', width: '40px', textAlign: 'center' }}>N°</th>
                                        <th style={{ border: '1px solid #d1d5db', padding: '8px 12px', textAlign: 'center' }}>Número de Chasis / VIN</th>
                                        <th style={{ border: '1px solid #d1d5db', padding: '8px 12px', textAlign: 'center' }}>Número de Motor</th>
                                        <th style={{ border: '1px solid #d1d5db', padding: '8px 8px', width: '90px', textAlign: 'center' }}>Color</th>
                                        <th style={{ border: '1px solid #d1d5db', padding: '8px 8px', width: '130px', textAlign: 'center' }}>Condición de Stock</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {unidadesFisicas.length > 0 ? (
                                        unidadesFisicas.map((unidad: any, index: number) => (
                                            <tr key={index} style={{ color: '#000000', backgroundColor: '#ffffff' }}>
                                                <td style={{ border: '1px solid #d1d5db', padding: '8px 4px', textAlign: 'center', color: '#4b5563' }}>
                                                    {index + 1}
                                                </td>
                                                <td style={{ border: '1px solid #d1d5db', padding: '8px 12px', textAlign: 'center', fontFamily: 'monospace' }}>
                                                    {unidad.nro_serie_chasis}
                                                </td>
                                                <td style={{ border: '1px solid #d1d5db', padding: '8px 12px', textAlign: 'center', fontFamily: 'monospace' }}>
                                                    {unidad.nro_motor || '---'}
                                                </td>
                                                <td style={{ border: '1px solid #d1d5db', padding: '8px', textAlign: 'center' }}>
                                                    {unidad.color_nombre || '---'}
                                                </td>
                                                <td style={{ border: '1px solid #d1d5db', padding: '8px', textAlign: 'center' }}>
                                                    <span style={{
                                                        display: 'inline-block',
                                                        padding: '2px 8px',
                                                        backgroundColor: unidad.estado_stock === 'disponible' ? '#f0fdf4' : '#fef3c7',
                                                        color: unidad.estado_stock === 'disponible' ? '#16a34a' : '#d97706',
                                                        border: `1px solid ${unidad.estado_stock === 'disponible' ? '#bbf7d0' : '#fde68a'}`,
                                                        borderRadius: '4px',
                                                        fontWeight: '700',
                                                        fontSize: '9px',
                                                        textTransform: 'uppercase'
                                                    }}>
                                                        {unidad.estado_stock || 'DISPONIBLE'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} style={{ textAlign: 'center', padding: '20px', color: '#9ca3af' }}>
                                                No hay unidades físicas registradas
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>

                            {/* Información de lote si existe */}
                            {detalleCompra.lotes && detalleCompra.lotes.length > 0 && (
                                <div style={{ marginTop: '16px' }}>
                                    <h4 style={{ fontSize: '10px', fontWeight: '700', margin: '0 0 8px 0', color: '#475569' }}>
                                        Información de Lotes
                                    </h4>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #d1d5db', fontSize: '9px' }}>
                                        <thead>
                                            <tr style={{ backgroundColor: '#e5e7eb' }}>
                                                <th style={{ padding: '4px 8px', textAlign: 'left' }}>Lote</th>
                                                <th style={{ padding: '4px 8px', textAlign: 'left' }}>Producto</th>
                                                <th style={{ padding: '4px 8px', textAlign: 'right' }}>Costo Unit.</th>
                                                <th style={{ padding: '4px 8px', textAlign: 'right' }}>PVP Público</th>
                                                <th style={{ padding: '4px 8px', textAlign: 'right' }}>PVP Mayorista</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {detalleCompra.lotes.map((lote: any, idx: number) => (
                                                <tr key={idx}>
                                                    <td style={{ padding: '4px 8px', border: '1px solid #e5e7eb' }}>{lote.numero_lote}</td>
                                                    <td style={{ padding: '4px 8px', border: '1px solid #e5e7eb' }}>
                                                        {detalleCompra.compra_detalles?.find(d => d.producto_id === lote.producto_id)?.producto?.nombre || '---'}
                                                    </td>
                                                    <td style={{ padding: '4px 8px', border: '1px solid #e5e7eb', textAlign: 'right' }}>{formatCurrency(Number(lote.precio_compra_unitario))}</td>
                                                    <td style={{ padding: '4px 8px', border: '1px solid #e5e7eb', textAlign: 'right' }}>{formatCurrency(Number(lote.precio_venta_publico))}</td>
                                                    <td style={{ padding: '4px 8px', border: '1px solid #e5e7eb', textAlign: 'right' }}>{formatCurrency(Number(lote.precio_mayorista || 0))}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* FIRMAS */}
                        <div style={{ marginTop: 'auto', paddingTop: '40px' }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                maxWidth: '450px',
                                margin: '0 auto',
                                width: '100%'
                            }}>
                                <div style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{ borderTop: '1px solid #000', paddingTop: '8px', width: '90%', margin: '0 auto' }}></div>
                                    <p style={{ fontSize: '9px', fontWeight: 'bold', margin: '6px 0 0 0' }}>FIRMA AUTORIZADA JEFATURA</p>
                                </div>
                                <div style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{ borderTop: '1px solid #000', paddingTop: '8px', width: '90%', margin: '0 auto' }}></div>
                                    <p style={{ fontSize: '9px', fontWeight: 'bold', margin: '6px 0 0 0' }}>FECHA DE CONFORMIDAD</p>
                                </div>
                            </div>
                            <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '7px', color: '#9ca3af' }}>
                                Documento generado electrónicamente - Válido como comprobante de recepción
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}