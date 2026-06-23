<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;

class PermissionTableSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Agrupar todos los permisos en un solo array
        $todosLosPermisos = [
            // Módulo Inventario
            'productos.index', 'productos.view', 'productos.create', 'productos.store', 'productos.edit',
            'productos.update', 'productos.delete', 'productos.restore', 'productos.force-delete',
            'productos.status', 'productos.import', 'productos.view-trash',
            
            'ficha-tecnica.index', 'ficha-tecnica.view', 'ficha-tecnica.create','ficha-tecnica.store',
            'ficha-tecnica.edit', 'ficha-tecnica.update', 'ficha-tecnica.delete',
            'ficha-tecnica.restore', 'ficha-tecnica.force-delete', 'ficha-tecnica.view-trash',
            
            'unidades-fisicas.index', 'unidades-fisicas.view', 'unidades-fisicas.create',
            'unidades-fisicas.edit', 'unidades-fisicas.update', 'unidades-fisicas.delete',
            'unidades-fisicas.restore', 'unidades-fisicas.force-delete', 'unidades-fisicas.status',
            'unidades-fisicas.view-trash',
            
            'categorias.index', 'categorias.view', 'categorias.create', 'categorias.store',
            'categorias.edit', 'categorias.update', 'categorias.delete', 'categorias.restore',
            'categorias.force-delete', 'categorias.status', 'categorias.view-trash',
            
            'marcas.index', 'marcas.view', 'marcas.create', 'marcas.store', 'marcas.edit',
            'marcas.update', 'marcas.delete', 'marcas.restore', 'marcas.force-delete',
            'marcas.status', 'marcas.view-trash',
            
            'kardex.index', 'kardex.view', 'kardex.export', 'kardex.print',
            'ajustes-stock.index',
            
            // Módulo Logística
            'ubicaciones.index', 'ubicaciones.view', 'ubicaciones.create', 'ubicaciones.store',
            'ubicaciones.edit', 'ubicaciones.update', 'ubicaciones.delete', 'ubicaciones.restore',
            'ubicaciones.force-delete', 'ubicaciones.view-trash', 'ubicaciones.status',
            
            'contenedores-lpn.index', 'contenedores-lpn.view', 'contenedores-lpn.create','contenedores-lpn.store',
            'contenedores-lpn.show', 'contenedores-lpn.packing-list','contenedores-lpn.update','contenedores-lpn.edit',
            
            'dashboard.index', 'recepcion.index', 'cargar.index', 'consultar-lpn.index',
            'asignacion-lpn.index',
            
            // Módulo Operaciones
            'transferencias.index', 'transferencias.view', 'transferencias.create',
            'transferencias.store', 'transferencias.edit', 'transferencias.update',
            'transferencias.delete', 'transferencias.approve', 'transferencias.cancel',
            'transferencias.load-units', 'transferencias.export', 'transferencias.view-trash','transferencias.show',
            
            'ordenesCompras.index', 'ordenesCompras.create', 'ordenesCompras.store',
            'ordenesCompras.show', 'ordenesCompras.edit', 'ordenesCompras.update',
            'ordenesCompras.import', 'ordenesCompras.prepararRecepcion', 'ordenesCompras.recepcionar',
            'ordenesCompras.print', 'ordenesCompras.export', 'ordenesCompras.anular-oc',
            'ordenesCompras.verificar-oc', 'ordenesCompras.cambiar-estado',
            
            'guias-remision.index', 'guias-remision.show','guias-remision.create', 'guias-remision.store',
            'guias-remision.enviar-sunat', 'guias-remision.imprimir', 'guias-remision.visualizar',

            // Módulo Personas
            'clientes.index', 'clientes.view', 'clientes.create', 'clientes.store',
            'clientes.edit', 'clientes.update', 'clientes.delete', 'clientes.restore',
            'clientes.force-delete', 'clientes.status', 'clientes.view-trash',
            
            'proveedores.index', 'proveedores.show', 'proveedores.create', 'proveedores.store',
            'proveedores.edit', 'proveedores.update', 'proveedores.delete', 'proveedores.restore',
            'proveedores.force-delete', 'proveedores.status', 'proveedores.view-trash',
            
            'usuarios.index', 'usuarios.view', 'usuarios.create', 'usuarios.store',
            'usuarios.edit', 'usuarios.update', 'usuarios.delete', 'usuarios.restore',
            'usuarios.force-delete', 'usuarios.status', 'usuarios.assign-roles',
            'usuarios.update-password', 'usuarios.view-trash',
            
            // Módulo Configuración
            'sucursales.index', 'sucursales.view', 'sucursales.create', 'sucursales.edit',
            'sucursales.update', 'sucursales.delete', 'sucursales.restore',
            'sucursales.force-delete', 'sucursales.status', 'sucursales.view-trash',
            
            'roles-permisos.index', 'roles-permisos.view', 'roles-permisos.create',
            'roles-permisos.edit', 'roles-permisos.update', 'roles-permisos.delete',
            
            'perfil.index', 'perfil.edit', 'perfil.password', 'perfil.avatar',


            // Funciones de LPN
            'funcion-lpn.ubicar','funcion-lpn.extraer','funcion-lpn.dividir'
        ];
        
        // Crear los permisos
        foreach ($todosLosPermisos as $permiso) {
            Permission::firstOrCreate(['name' => $permiso, 'guard_name' => 'web']);
        }
        
        $this->command->info('✅ Permisos creados: ' . count($todosLosPermisos));
    }
}