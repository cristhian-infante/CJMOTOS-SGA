<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Carbon\Carbon;
use App\Models\Ventas\Venta;


class VentaTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ventas = [
            // Venta 1: Venta de contado en Lima
            [
                'sucursal_id' => 1,
                'cliente_id' => 1,
                'vendedor_id' => 1,
                'tipo_comprobante' => 'BOLETA',
                'serie_comprobante' => 'B001',
                'numero_comprobante' => '00000001',
                'fecha_emision' => '2025-03-10 15:30:00',
                'tipo_venta' => 'contado',
                'comision_vendedor' => 100.00,
                'cuotas' => null,
                'tasa_interes_mensual' => null,
                'monto_cuota' => null,
                'fecha_primer_pago' => null,
                'porcentaje_igv' => 18.00,
                'subtotal' => 7203.39,
                'igv_total' => 1296.61,
                'total' => 8500.00,
                'estado' => 'PAGADO',
                'metodo_pago' => 'EFECTIVO',
                'estado_sunat' => 'ACEPTADO',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // Venta 2: Venta a crédito en Piura
            [
                'sucursal_id' => 2,
                'cliente_id' => 2,
                'vendedor_id' => 1,
                'tipo_comprobante' => 'FACTURA',
                'serie_comprobante' => 'F001',
                'numero_comprobante' => '00000001',
                'fecha_emision' => '2025-03-20 11:00:00',
                'tipo_venta' => 'credito',
                'comision_vendedor' => 150.00,
                'cuotas' => 6,
                'tasa_interes_mensual' => 2.50,
                'monto_cuota' => 1680.00,
                'fecha_primer_pago' => '2025-04-20',
                'porcentaje_igv' => 18.00,
                'subtotal' => 8050.85,
                'igv_total' => 1449.15,
                'total' => 9500.00,
                'estado' => 'PENDIENTE',
                'metodo_pago' => 'CREDITO',
                'estado_sunat' => 'PENDIENTE',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($ventas as $venta) {
            Venta::create($venta);
        }
    }
}
