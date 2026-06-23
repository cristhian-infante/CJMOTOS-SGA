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
        $this->command->info("✅ Los contenedores LPN/CTN se crearán dinámicamente en LpnContenidoTableSeeder");
        // No crear contenedores vacíos aquí
    }
}