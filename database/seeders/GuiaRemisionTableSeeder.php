<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Inventario\GuiaRemision;
use Carbon\Carbon;

class GuiaRemisionTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $guiasRemision = [
            // Guía para transferencia 1 (Lima -> Piura)
            [
                'transferencia_id' => 1,
                'venta_id' => null,
                'sucursal_origen_id' => 1,
                'sucursal_destino_id' => 2,
                'serie' => 'T001',
                'numero' => '00000001',
                'fecha_emision' => '2025-02-28',
                'fecha_inicio_traslado' => '2025-02-28',
                'ubigeo_partida' => '200101',
                'direccion_partida' => 'Av. Javier Prado Este 1840',
                'ubigeo_llegada' => '200101',
                'direccion_llegada' => 'Av. Los Ficus 123, Piura',
                'motivo_traslado' => '04',
                'modalidad_transporte' => '02',
                'transportista_ruc' => '20601234567',
                'transportista_razon_social' => 'Transportes El Rápido SAC',
                'conductor_dni' => '45678912',
                'conductor_nombre' => 'Carlos Mendoza',
                'conductor_licencia' => 'A-456123',
                'vehiculo_placa' => 'AB-1234',
                'estado_sunat' => 'ACEPTADO',
                'descripcion_sustento' => 'Traslado de 2 unidades Honda XR150 para stock',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // Guía para transferencia 2 (Lima -> Chiclayo)
            [
                'transferencia_id' => 2,
                'venta_id' => null,
                'sucursal_origen_id' => 1,
                'sucursal_destino_id' => 3,
                'serie' => 'T001',
                'numero' => '00000002',
                'fecha_emision' => '2025-04-01',
                'fecha_inicio_traslado' => '2025-04-01',
                'ubigeo_partida' => '200101',
                'direccion_partida' => 'Av. Javier Prado Este 1840',
                'ubigeo_llegada' => '200101',
                'direccion_llegada' => 'Av. Los Ficus 123, Chiclayo',
                'motivo_traslado' => '01',
                'modalidad_transporte' => '02',
                'transportista_ruc' => '20456789012',
                'transportista_razon_social' => 'Transportes del Norte SRL',
                'conductor_dni' => '78912345',
                'conductor_nombre' => 'Luis Ramírez',
                'conductor_licencia' => 'A-789456',
                'vehiculo_placa' => 'CD-5678',
                'estado_sunat' => 'ACEPTADO',
                'descripcion_sustento' => 'Traslado de 3 unidades Yamaha MT15 (chasis: 93YMT15XX8M500101, 93YMT15XX8M500102, 93YMT15XX8M500103) para cliente reservado',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach($guiasRemision as $guia){
            GuiaRemision::create($guia);
        }
    }
}
