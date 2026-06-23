<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\General\Sucursal;

class SucursalesTableSeeder extends Seeder
{
    public function run(): void
    {
         $sucursales = [
            ['codigo' => 'CJM-LIM-01','ruc' => '20521394183','nombre' => 'CJ MOTOS - CASA CENTRAL','direccion' => 'Av. Javier Prado Este 1840','telefono' => '01 2345678','email_contacto' => 'cj.motos@cjmotos.com','ciudad' => 'Lima','ubigeo'=>'150101','es_principal' => true,'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now(),],
            ['codigo' => 'CJM-PIU-01','ruc' => '20567890124','nombre' => 'CJ MOTOS - PIURA','direccion' => 'Av. Los Ficus 123, Piura','telefono' => '073 234567','email_contacto' => 'cjmotos.piura@cjmotos.com','ciudad' => 'Piura','ubigeo'=>'200101', 'es_principal' => false,'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now(),],
            ['codigo' => 'CJM-CHI-01','ruc' => '20567890128','nombre' => 'CJ MOTOS - CHICLAYO','direccion' => 'Av. Los Ficus 123, Chiclayo','telefono' => '074 234567','email_contacto' => 'cjmotos.chiclayo@cjmotos.com','ciudad' => 'Chiclayo','ubigeo'=>'180101', 'es_principal' => false,'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now(),],
        ];

        foreach ($sucursales as $sucursal) {
            Sucursal::create($sucursal);
        }
    }
}
