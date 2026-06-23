<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Ventas\Cliente;

class ClientesTableSeeder extends Seeder
{
    public function run(): void
    {
        $clientes =[
            //Clientes personas naturales
            [
                'tipo_documento' => 'DNI',
                'numero_documento' => '74125896',
                'nombre_razon_social' => 'Carlos',
                'apellido_paterno' => 'Saavedra',
                'apellido_materno' => 'Lozada',
                'correo' => '',
                'telefono' => '',
                'direccion' => '',
                'ciudad' => '',
                'esta_activo' => true,
                'created_by' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            //Clientes empresa
            [
                'tipo_documento' => 'RUC',
                'numero_documento' => '20518425822',
                'nombre_razon_social' => 'Paradero Las Motos SAC',
                'apellido_paterno' => null,
                'apellido_materno' => null,
                'correo' => 'paraderolasmotos@gmail.com',
                'telefono' => '+51 952365282',
                'direccion' => 'Av. Los Ingenieros 1712 La Victoria',
                'ciudad' => 'Piura',
                'esta_activo' => true,
                'created_by' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($clientes as $cliente) {
            Cliente::create($cliente);
        }
    }
}
