<?php

namespace Database\Seeders;

use App\Models\Auth\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class UsuarioTableSeeder extends Seeder
{
    public function run(): void
    {
        // Crear roles si no existen
        $roles = [
            'Super Administrador',
            'Gerente General',
            'Jefe de Tienda',
            'Vendedor',
            'Jefe de Almacén',
            'Auxiliar de Almacén',
        ];

        foreach ($roles as $rol) {
            Role::firstOrCreate(['name' => $rol, 'guard_name' => 'web']);
        }

        $this->command->info('✅ Roles creados correctamente');

        // 1. SUPER ADMINISTRADOR (Sucursal 1 - Principal)
        $superAdmin = User::firstOrCreate(
            [
                'email' => 'cristhian.infante@cjmotos.com',
            ],
            [
                'nombres' => 'Cristhian',
                'apellidos' => 'Infante Bure',
                'username' => 'CINFANTE',
                'password' => Hash::make('Infante2402*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 1,
                'tipo_documento' => 'DNI',
                'documento' => '70382140',
                'telefono' => '+51 958002505',
                'direccion' => 'Mz A10 Lt 11 Nuevo Horizonte',
                'sexo' => 'M',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $superAdmin->assignRole('Super Administrador');
        $this->command->info('✅ Super Administrador creado - Sucursal 1');

        // 2. GERENTE GENERAL
        $genGeneral = User::firstOrCreate(
            [
                'email' => 'yaritza.torres@cjmotos.com',
            ],
            [
                'nombres' => 'Yaritza Yanina',
                'apellidos' => 'Torres Ruiz',
                'username' => 'YTORRES',
                'password' => Hash::make('Torres2402*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 1,
                'tipo_documento' => 'DNI',
                'documento' => '25287487',
                'telefono' => '+51 974301387',
                'direccion' => 'Mz A10 Lt 11 Nuevo Horizonte',
                'sexo' => 'F',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $genGeneral->assignRole('Gerente General');
        $this->command->info('✅ Gerente General creado - Sucursal 1');

        // 3. JEFE DE TIENDA - Sucursal 1
        $jefeTienda1 = User::firstOrCreate(
            [
                'email' => 'jefe.tienda1@cjmotos.com',
            ],
            [
                'nombres' => 'Luis',
                'apellidos' => 'Ramirez Soto',
                'username' => 'LRAMIREZ1',
                'password' => Hash::make('Ramirez2402*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 1,
                'tipo_documento' => 'DNI',
                'documento' => '74516201',
                'telefono' => '+51 945476301',
                'direccion' => 'Mz A12 Lt 15 Nuevo Horizonte',
                'sexo' => 'M',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $jefeTienda1->assignRole('Jefe de Tienda');
        $this->command->info('✅ Jefe de Tienda creado - Sucursal 1');

        // 4. JEFE DE TIENDA - Sucursal 2
        $jefeTienda2 = User::firstOrCreate(
            [
                'email' => 'jefe.tienda2@cjmotos.com',
            ],
            [
                'nombres' => 'Maria',
                'apellidos' => 'Gonzales Perez',
                'username' => 'MGONZALES',
                'password' => Hash::make('Gonzales2402*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 2,
                'tipo_documento' => 'DNI',
                'documento' => '74516202',
                'telefono' => '+51 945476302',
                'direccion' => 'Av. Siempre Viva 123 - Lima',
                'sexo' => 'F',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $jefeTienda2->assignRole('Jefe de Tienda');
        $this->command->info('✅ Jefe de Tienda creado - Sucursal 2');

        // 5. JEFE DE TIENDA - Sucursal 3
        $jefeTienda3 = User::firstOrCreate(
            [
                'email' => 'jefe.tienda3@cjmotos.com',
            ],
            [
                'nombres' => 'Carlos',
                'apellidos' => 'Mendoza Rojas',
                'username' => 'CMENDOZA',
                'password' => Hash::make('Mendoza2402*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 3,
                'tipo_documento' => 'DNI',
                'documento' => '74516203',
                'telefono' => '+51 945476303',
                'direccion' => 'Calle Los Pinos 456 - Arequipa',
                'sexo' => 'M',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $jefeTienda3->assignRole('Jefe de Tienda');
        $this->command->info('✅ Jefe de Tienda creado - Sucursal 3');

        // 6. VENDEDORES
        // Vendedor Sucursal 1
        $vendedor1 = User::firstOrCreate(
            [
                'email' => 'juan.perez@cjmotos.com',
            ],
            [
                'nombres' => 'Juan',
                'apellidos' => 'Perez Lopez',
                'username' => 'JPEREZ',
                'password' => Hash::make('Perez2410*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 1,
                'tipo_documento' => 'DNI',
                'documento' => '75328060',
                'telefono' => '+51 975018340',
                'direccion' => 'Mz A30 Lt 13 Nuevo Horizonte',
                'sexo' => 'M',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $vendedor1->assignRole('Vendedor');
        $this->command->info('✅ Vendedor creado - Sucursal 1');

        // Vendedor Sucursal 2
        $vendedor2 = User::firstOrCreate(
            [
                'email' => 'jhony.monzon@cjmotos.com',
            ],
            [
                'nombres' => 'Jhony',
                'apellidos' => 'Monzón Ruiz',
                'username' => 'JMONZON',
                'password' => Hash::make('Monzon2410*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 2,
                'tipo_documento' => 'DNI',
                'documento' => '75328061',
                'telefono' => '+51 975018341',
                'direccion' => 'Av. Brasil 456 - Lima',
                'sexo' => 'M',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $vendedor2->assignRole('Vendedor');
        $this->command->info('✅ Vendedor creado - Sucursal 2');

        // Vendedor Sucursal 3
        $vendedor3 = User::firstOrCreate(
            [
                'email' => 'ana.martinez@cjmotos.com',
            ],
            [
                'nombres' => 'Ana',
                'apellidos' => 'Martinez Castro',
                'username' => 'AMARTINEZ',
                'password' => Hash::make('Martinez2410*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 3,
                'tipo_documento' => 'DNI',
                'documento' => '75328062',
                'telefono' => '+51 975018342',
                'direccion' => 'Calle La Paz 789 - Arequipa',
                'sexo' => 'F',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $vendedor3->assignRole('Vendedor');
        $this->command->info('✅ Vendedor creado - Sucursal 3');

        // 7. JEFE DE ALMACÉN - Sucursal 1
        $jefeAlmacen1 = User::firstOrCreate(
            [
                'email' => 'jefe.almacen1@cjmotos.com',
            ],
            [
                'nombres' => 'Roberto',
                'apellidos' => 'Navarro Lopez',
                'username' => 'RNAVARRO',
                'password' => Hash::make('Navarro2413*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 1,
                'tipo_documento' => 'DNI',
                'documento' => '12345601',
                'telefono' => '+51 987654301',
                'direccion' => 'Mz A29 Lt 16 Nuevo Horizonte',
                'sexo' => 'M',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $jefeAlmacen1->assignRole('Jefe de Almacén');
        $this->command->info('✅ Jefe de Almacén creado - Sucursal 1');

        // 8. JEFE DE ALMACÉN - Sucursal 2
        $jefeAlmacen2 = User::firstOrCreate(
            [
                'email' => 'jefe.almacen2@cjmotos.com',
            ],
            [
                'nombres' => 'Patricia',
                'apellidos' => 'Diaz Flores',
                'username' => 'PDIAZ',
                'password' => Hash::make('Diaz2413*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 2,
                'tipo_documento' => 'DNI',
                'documento' => '12345602',
                'telefono' => '+51 987654302',
                'direccion' => 'Av. Argentina 789 - Lima',
                'sexo' => 'F',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $jefeAlmacen2->assignRole('Jefe de Almacén');
        $this->command->info('✅ Jefe de Almacén creado - Sucursal 2');

        // 9. JEFE DE ALMACÉN - Sucursal 3
        $jefeAlmacen3 = User::firstOrCreate(
            [
                'email' => 'jefe.almacen3@cjmotos.com',
            ],
            [
                'nombres' => 'Miguel',
                'apellidos' => 'Sanchez Torres',
                'username' => 'MSANCHEZ',
                'password' => Hash::make('Sanchez2413*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 3,
                'tipo_documento' => 'DNI',
                'documento' => '12345603',
                'telefono' => '+51 987654303',
                'direccion' => 'Calle Santa Marta 321 - Arequipa',
                'sexo' => 'M',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $jefeAlmacen3->assignRole('Jefe de Almacén');
        $this->command->info('✅ Jefe de Almacén creado - Sucursal 3');

        // 10. AUXILIARES DE ALMACÉN
        // Auxiliar Sucursal 1
        $auxAlmacen1 = User::firstOrCreate(
            [
                'email' => 'auxiliar.almacen1@cjmotos.com',
            ],
            [
                'nombres' => 'Carlos',
                'apellidos' => 'Torres Ruiz',
                'username' => 'CTORRES',
                'password' => Hash::make('Torres2413*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 1,
                'tipo_documento' => 'DNI',
                'documento' => '12135401',
                'telefono' => '+51 987654311',
                'direccion' => 'Mz A29 Lt 16 Nuevo Horizonte',
                'sexo' => 'M',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $auxAlmacen1->assignRole('Auxiliar de Almacén');
        $this->command->info('✅ Auxiliar de Almacén creado - Sucursal 1');

        // Auxiliar Sucursal 2
        $auxAlmacen2 = User::firstOrCreate(
            [
                'email' => 'auxiliar.almacen2@cjmotos.com',
            ],
            [
                'nombres' => 'Carlos',
                'apellidos' => 'Palma Vasquez',
                'username' => 'CPALMA',
                'password' => Hash::make('Palma2413*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 2,
                'tipo_documento' => 'DNI',
                'documento' => '12135402',
                'telefono' => '+51 987659312',
                'direccion' => 'Av. Colonial 654 - Lima',
                'sexo' => 'M',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $auxAlmacen2->assignRole('Auxiliar de Almacén');
        $this->command->info('✅ Auxiliar de Almacén creado - Sucursal 2');

        // Auxiliar Sucursal 3
        $auxAlmacen3 = User::firstOrCreate(
            [
                'email' => 'auxiliar.almacen3@cjmotos.com',
            ],
            [
                'nombres' => 'Laura',
                'apellidos' => 'Garcia Mejia',
                'username' => 'LGARCIA',
                'password' => Hash::make('Garcia2413*'),
                'requiere_cambio_contrasena' => false,
                'sucursal_id' => 3,
                'tipo_documento' => 'DNI',
                'documento' => '12135403',
                'telefono' => '+51 987659313',
                'direccion' => 'Calle Dolores 987 - Arequipa',
                'sexo' => 'F',
                'esta_activo' => true,
                'email_verified_at' => now(),
            ]
        );
        $auxAlmacen3->assignRole('Auxiliar de Almacén');
        $this->command->info('✅ Auxiliar de Almacén creado - Sucursal 3');
    }
}