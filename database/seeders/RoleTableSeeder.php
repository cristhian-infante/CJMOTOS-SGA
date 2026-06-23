<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleTableSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Crear roles si no existen
        $roles = [
            'Super Administrador',
            'Administrador',
            'Gerente Sucursal',  
            'Gerente de Inventario',
            'Vendedor',
            'Almacenero',
            'Jefe de Tienda',
            'Auxiliar de Almacén',
            'Usuario',
        ];

        foreach ($roles as $roleName) {
            Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);
        }

        // Asignar permisos a cada rol
        // 1. SUPER ADMINISTRADOR
        $superAdmin = Role::where('name', 'Super Administrador')->first();
        $superAdmin->syncPermissions(Permission::all());

        // 2. ADMINISTRADOR
        $admin = Role::where('name', 'Administrador')->first();
        $admin->syncPermissions(Permission::all());

        // 3. GERENTE SUCURSAL
        $gerenteSucursal = Role::where('name', 'Gerente Sucursal')->first();
        $gerenteSucursal->syncPermissions([
            'dashboard.index',
            'productos.index', 'productos.create', 'productos.edit',
            'categorias.index', 'categorias.create', 'categorias.edit',
            'marcas.index', 'marcas.create', 'marcas.edit',            
            'clientes.index', 'clientes.create',
            'sucursales.index',
            'perfil.index', 'perfil.edit', 'perfil.password',
        ]);

        // 4. GERENTE DE INVENTARIO
        $gerenteInventario = Role::where('name', 'Gerente de Inventario')->first();
        $gerenteInventario->syncPermissions([
            'dashboard.index',
            'productos.index', 'productos.create', 'productos.edit', 'productos.status',
            'categorias.index', 'categorias.create', 'categorias.edit', 'categorias.status',
            'marcas.index', 'marcas.create', 'marcas.edit', 'marcas.status',
            'kardex.index',
            'ajustes-stock.index', 
            'ubicaciones.index', 'ubicaciones.create', 'ubicaciones.edit',
            'contenedores-lpn.index', 'contenedores-lpn.create',
            'transferencias.index', 'transferencias.create',
            'perfil.index', 'perfil.edit', 'perfil.password',
        ]);

        // 5. VENDEDOR
        $vendedor = Role::where('name', 'Vendedor')->first();
        $vendedor->syncPermissions([
            'dashboard.index',
            'productos.index',            
            'clientes.index', 'clientes.create',
            'perfil.index', 'perfil.edit', 'perfil.password',
        ]);

        // 6. ALMACENERO
        $almacenero = Role::where('name', 'Almacenero')->first();
        $almacenero->syncPermissions([
            'dashboard.index',
            'productos.index', 'productos.create', 'productos.edit',
            'categorias.index',
            'marcas.index',
            'ubicaciones.index',
            'contenedores-lpn.index', 'contenedores-lpn.create',
            'transferencias.index',
            'perfil.index', 'perfil.edit', 'perfil.password',
        ]);

        // 7. AUXILIAR DE ALMACÉN
        $auxAlmacen = Role::where('name', 'Auxiliar de Almacén')->first();
        $auxAlmacen->syncPermissions([
            'productos.index', 
            'categorias.index',
            'marcas.index',
            'ubicaciones.index',
            'contenedores-lpn.index',
            'transferencias.index',
            'recepcion.index', 
            'cargar.index',
            'consultar-lpn.index',
            'asignacion-lpn.index',
            'ordenesCompras.index'
        ]);

        // 8. USUARIO
        $usuario = Role::where('name', 'Usuario')->first();
        $usuario->syncPermissions([
            'dashboard.index',
            'perfil.index', 'perfil.edit', 'perfil.password',
        ]);

        $jefeTienda = Role::where('name', 'Jefe de Tienda')->first();
        $jefeTienda->syncPermissions([
            'dashboard.index',
            'productos.index', 
            'categorias.index',
            'marcas.index', 
            'kardex.index',
            'ajustes-stock.index', 
            'ubicaciones.index', 'ubicaciones.create', 'ubicaciones.edit',
            'contenedores-lpn.index', 'contenedores-lpn.create','contenedores-lpn.store','contenedores-lpn.update','contenedores-lpn.edit',
            'transferencias.index', 'transferencias.create',
            'transferencias.store', 'transferencias.edit', 'transferencias.update',
            'transferencias.delete', 'transferencias.approve', 'transferencias.cancel',
            'transferencias.load-units', 'transferencias.export', 'transferencias.view-trash','transferencias.show',
            'perfil.index', 'perfil.edit', 'perfil.password',
        ]);

        $this->command->info('✅ Roles creados y permisos asignados correctamente');
    }
}