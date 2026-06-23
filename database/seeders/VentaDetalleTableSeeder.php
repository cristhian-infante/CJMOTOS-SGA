<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Ventas\VentaDetalle;
use Carbon\Carbon;

class VentaDetalleTableSeeder  extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ventaDetalles = [
            // Venta 1: Honda XR150
            [
                'venta_id' => 1,
                'producto_id' => 4,
                'lote_id' => 1,
                'unidad_fisica_id' => 9,
                'contenedor_lpn_id' => null,
                'cantidad' => 1,
                'precio_unitario' => 8500.00,
                'subtotal' => 8500.00,
                'descuento' => 0,
                'costo_unitario' => 6500.00,
                'comision_detalle' => 50.00,
                'margen_ganancia' => 2000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // Venta 2: Yamaha MT15
            [
                'venta_id' => 2,
                'producto_id' => 5,
                'lote_id' => 3,
                'unidad_fisica_id' => 18,
                'contenedor_lpn_id' => null,
                'cantidad' => 1,
                'precio_unitario' => 9500.00,
                'subtotal' => 9500.00,
                'descuento' => 0,
                'costo_unitario' => 7500.00,
                'comision_detalle' => 75.00,
                'margen_ganancia' => 2000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // Venta 2: Aceite Motul (accesorio)
            [
                'venta_id' => 2,
                'producto_id' => 1,
                'lote_id' => null,
                'unidad_fisica_id' => null,
                'contenedor_lpn_id' => 4,
                'cantidad' => 2,
                'precio_unitario' => 30.00,
                'subtotal' => 60.00,
                'descuento' => 0,
                'costo_unitario' => 20.00,
                'comision_detalle' => 2.00,
                'margen_ganancia' => 10.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach($ventaDetalles as $ventaDetalle){
            VentaDetalle::create($ventaDetalle);
        }
    }
}
