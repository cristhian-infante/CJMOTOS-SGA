<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Logistica\ContenedorLpn;
use App\Models\General\Sucursal;
use App\Models\Inventario\Ubicacion;
use Carbon\Carbon;

class ContenedorLpnTableSeeder extends Seeder
{
    public function run(): void
    {
        $sucursalLima = Sucursal::where('codigo', 'CJM-LIM-01')->first()->id;
        
        // Obtener ubicaciones VIN y REPUESTOS
        $ubicacionesVIN = Ubicacion::where('sucursal_id', $sucursalLima)
            ->where('tipo_almacenamiento', 'VIN')
            ->get();
        
        $ubicacionesRepuestos = Ubicacion::where('sucursal_id', $sucursalLima)
            ->where('tipo_almacenamiento', 'REPUESTOS')
            ->get();
        
        $contenedores = [];
        
        // =============================================================
        // LPNs PARA VEHÍCULOS - Formato: LPNLIM010000000XX
        // =============================================================
        $lpnCounter = 1;
        foreach ($ubicacionesVIN as $ubicacion) {
            $contenedores[] = [
                'codigo_lpn' => 'LPNLIM01' . str_pad($lpnCounter++, 8, '0', STR_PAD_LEFT),
                'sucursal_id' => $sucursalLima,
                'ubicacion_id' => $ubicacion->id,
                'estado' => 'VACIO',
                'tipo_lpn' => 'LPN',
                'created_by' => 1,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];
        }
        
        // =============================================================
        // CTNs PARA PRODUCTOS GENERALES - Formato: CTNLIM010000000XX
        // =============================================================
        $ctnCounter = 1;
        foreach ($ubicacionesRepuestos as $ubicacion) {
            $contenedores[] = [
                'codigo_lpn' => 'CTNLIM01' . str_pad($ctnCounter++, 8, '0', STR_PAD_LEFT),
                'sucursal_id' => $sucursalLima,
                'ubicacion_id' => $ubicacion->id,
                'estado' => 'VACIO',
                'tipo_lpn' => 'CTN',
                'created_by' => 1,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];
        }
        
        
        
        foreach ($contenedores as $contenedor) {
            ContenedorLpn::updateOrCreate(
                ['codigo_lpn' => $contenedor['codigo_lpn']],
                $contenedor
            );
        }
        
        $this->command->info('✅ Contenedores LPN/CTN creados en LIMA: ' . count($contenedores));
       
    }
}