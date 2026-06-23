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

        $modulosLogistica = [
                   $productos = []
        ];




        $permisos = [
            // ========== DASHBOARD ==========
            'dashboard.index',
                        
    // ========== INVENTARIO ==========
            // Productos
            'productos.index',//muestra paginas
            'productos.view', // detalle
            'productos.create', // crear
            'productos.edit', // editar
            'productos.update', // actualizar
            'productos.delete', // eliminar
            'productos.restore', // restaurar
            'productos.force-delete', // eliminar permanentemente 
            'productos.status',// cambiar estado
            'productos.import', // importar 
            'productos.view-trash', // ver papelera

            // Ficha Tecnica
            'ficha-tecnica.index', // muestra paginas
            'ficha-tecnica.view', // detalle
            'ficha-tecnica.create', // crear
            'ficha-tecnica.edit', // editar
            'ficha-tecnica.update', // actualizar
            'ficha-tecnica.delete', // eliminar
            'ficha-tecnica.restore', // restaurar
            'ficha-tecnica.force-delete', // eliminar permanentemente
            'ficha-tecnica.view-trash', // ver papelera            
            
            // Unidades Físicas (VIN)
            'unidades-fisicas.index', // muestra paginas
            'unidades-fisicas.view', // detalle
            'unidades-fisicas.create', // crear
            'unidades-fisicas.edit', // editar
            'unidades-fisicas.update', // actualizar
            'unidades-fisicas.delete', // eliminar
            'unidades-fisicas.restore', // restaurar
            'unidades-fisicas.force-delete', // eliminar permanentemente
            'unidades-fisicas.status', // cambiar estado
            'unidades-fisicas.view-trash', // ver papelera
            
            // Categorías
            'categorias.index', // muestra paginas
            'categorias.view', // detalle
            'categorias.create', // crear
            'categorias.store', // guardar
            'categorias.edit', // editar
            'categorias.update', // actualizar
            'categorias.delete', // eliminar
            'categorias.restore', // restaurar
            'categorias.force-delete', // eliminar permanentemente
            'categorias.status', // cambiar estado
            'categorias.view-trash', // ver papelera
 
            // Marcas
            'marcas.index', // muestra paginas
            'marcas.view', // detalle
            'marcas.create', // crear
            'marcas.store', // guardar
            'marcas.edit', // editar
            'marcas.update', // actualizar
            'marcas.delete', // eliminar
            'marcas.restore', // restaurar
            'marcas.force-delete', // eliminar permanentemente
            'marcas.status', // cambiar estado
            'marcas.view-trash', // ver papelera 
            
            // Kardex
            'kardex.index', // muestra paginas
            'kardex.view', // detalle
            'kardex.export', // exportar
            'kardex.print', // imprimir
    // ===== LOGISTICA Y ALMACEN ======
            // Ubicaciones
            'ubicaciones.index', // muestra paginas
            'ubicaciones.view', // detalle
            'ubicaciones.create', // crear
            'ubicaciones.store', // guardar
            'ubicaciones.edit', // editar
            'ubicaciones.update', // actualizar
            'ubicaciones.delete', // eliminar
            'ubicaciones.restore', // restaurar
            'ubicaciones.force-delete', // eliminar permanentemente
            'ubicaciones.view-trash', // ver papelera
            'ubicaciones.status',
        // Contenedores (LPN)
            'contenedores-lpn.index', // muestra paginas
            'contenedores-lpn.view', // detalle
            'contenedores-lpn.create', // crear
            'contenedores-lpn.store', // guardar            
            'contenedores-lpn.packing-list', // packing-list
        //Recepcion y carga 
            'recepcion.index', // muestra paginas
            'carga.index',
            'consultar-lpn.index',
            'asignacion-lpn.index',
            // Transferencias
            'transferencias.index', // muestra paginas
            'transferencias.view', // detalle
            'transferencias.create', // crear
            'transferencias.store', // guardar
            'transferencias.edit', // editar
            'transferencias.update', // actualizar
            'transferencias.delete', // eliminar
            'transferencias.approve', // aprobar
            'transferencias.cancel', // cancelar
            'transferencias.load-units', // cargar unidades
            'transferencias.export', // exportar
            'transferencias.view-trash', // ver papelera



    // ========== PERSONAS ==========
            // Clientes
            'clientes.index', // muestra paginas
            'clientes.view', // detalle
            'clientes.create', // crear
            'clientes.store', // guardar
            'clientes.edit', // editar
            'clientes.update', // actualizar
            'clientes.delete', // eliminar
            'clientes.restore', // restaurar
            'clientes.force-delete', // eliminar permanentemente
            'clientes.status', // cambiar estado
            'clientes.view-trash', // ver papelera
            
            // Proveedores
            'proveedores.index', // muestra paginas
            'proveedores.show', // detalle
            'proveedores.create', // crear
            'proveedores.store', // guardar
            'proveedores.edit', // editar
            'proveedores.update', // actualizar
            'proveedores.delete',
            'proveedores.restore',
            'proveedores.force-delete',
            'proveedores.status',
            'proveedores.view-trash',
            
            // Usuarios / Staff
            'usuarios.index', // muestra paginas
            'usuarios.view', // detalle
            'usuarios.create', // crear
            'usuarios.store', // guardar
            'usuarios.edit', // editar
            'usuarios.update', // actualizar
            'usuarios.delete', // eliminar
            'usuarios.restore', // restaurar
            'usuarios.force-delete',
            'usuarios.status',// cambiar estado
            'usuarios.assign-roles',// asignar roles
            'usuarios.update-password',// actualizar contraseña
            'usuarios.view-trash', // ver papelera







































            
            
            // Ajustes de Stock
            'ajustes-stock.index',// muestra paginas
            'ajustes-stock.create',// crear
            'ajustes-stock.approve',// aprobar
            'ajustes-stock.reject',// rechazar
            'ajustes-stock.view-trash',// ver papelera

            // ========== LOGÍSTICA Y ALMACÉN ==========
            
            
            
            
            
            
            
            
            
            // ========== OPERACIONES ==========
            // Ventas
            'ventas.index', // muestra paginas
            'ventas.view', // detalle
            'ventas.create', // crear
            'ventas.edit', // editar
            'ventas.update', // actualizar
            'ventas.delete', // eliminar
            'ventas.anular', // anular
            'ventas.export', // exportar
            'ventas.print', // imprimir
            'ventas.view-trash', // ver papelera
            
            //new Compras(ORDENES COMPRAS)
            'ordenesCompras.index',//VISTA INDEX
            'ordenesCompras.create',//VISTA DE CREAR COMPRA IMPORTACION
            'ordenesCompras.store', // FUNCION PARA GUARDAR COMPRA IMPORTACION
            'ordenesCompras.show',//VISTA DETALLE COMPRA IMPORTACION
            'ordenesCompras.edit',//VISTA DE EDITAR COMPRA IMPORTACION
            'ordenesCompras.update', // FUNCION PARA ACTUALIZAR COMPRA IMPORTACION
            'ordenesCompras.import', // FUNCION PARA IMPORTAR COMPRA IMPORTACION(vehículos por Excel)
            'ordenesCompras.prepararRecepcion', // FUNCION PARA PREPARAR RECEPCION DE COMPRA IMPORTACION
            'ordenesCompras.recepcionar', // VISTA DE RECEPCION DE COMPRA IMPORTACION
            'ordenesCompras.print', // PERMISO PARA IMRIMIR 
            'ordenesCompras.export', // PERMISO PARA EXPORTAR
            'ordenesCompras.anular-oc', // PERMISO PARA ANULAR COMPRA IMPORTACION
            'ordenesCompras.verificar-oc', // PERMISO PARA VERIFICAR COMPRA IMPORTACION
            'ordenesCompras.cambiar-estado', // PERMISO PARA CAMBIAR ESTADO DE COMPRA IMPORTACION
            
            
            
            // ========== CONFIGURACIÓN ==========
            // Sucursales
            'sucursales.index', // muestra paginas
            'sucursales.view', // detalle
            'sucursales.create', // crear
            'sucursales.edit', // editar
            'sucursales.update', // actualizar
            'sucursales.delete', // eliminar
            'sucursales.restore', // restaurar
            'sucursales.force-delete', // eliminar permanentemente
            'sucursales.status', // cambiar estado
            'sucursales.view-trash', // ver papelera            
            // Roles y Permisos
            'roles-permisos.index', // muestra paginas
            'roles-permisos.view', // detalle
            'roles-permisos.create', // crear
            'roles-permisos.edit', // editar
            'roles-permisos.update', // actualizar
            'roles-permisos.delete', // eliminar
            
            // ========== PERFIL ==========
            'perfil.index', // muestra paginas
            'perfil.edit', // editar
            'perfil.password', // cambiar contraseña
            'perfil.avatar', // cambiar avatar
            
            // ========== REPORTES GENERALES ==========
            'reportes.index', // muestra paginas
            'reportes.export', // exportar
            'reportes.print', // imprimir
            'reportes.print',
            // ========== GARANTIAS ==========
            'garantias.index', // muestra paginas
        ];

        foreach ($permisos as $permiso) {
            Permission::firstOrCreate(['name' => $permiso, 'guard_name' => 'web']);
        }

        $this->command->info('✅ Permisos creados: ' . count($permisos));
    }
}