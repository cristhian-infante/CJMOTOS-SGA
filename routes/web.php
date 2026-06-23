<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Inventario\ProductoController;
use App\Http\Controllers\Inventario\UnidadFisicaController;
use App\Http\Controllers\Inventario\CategoriaController;
use App\Http\Controllers\Inventario\MarcaController;
use App\Http\Controllers\Inventario\KardexController;
use App\Http\Controllers\Inventario\AjusteInventarioController;
use App\Http\Controllers\Logistica\LpnTrazabilidadController;
use App\Http\Controllers\Logistica\CargarController;
use App\Http\Controllers\Logistica\AsignacionController;
use App\Http\Controllers\Ventas\GuiaRemisionController;
use App\Http\Controllers\Logistica\TransferenciaController;

use App\Http\Controllers\General\SucursalController;
use App\Http\Controllers\Auth\PasswordChangeController;

use App\Http\Controllers\Settings\RolePermissionController;
use App\Http\Controllers\Personas\UsuarioController;

use App\Http\Controllers\Compras\ProveedorController;
use App\Http\Controllers\Ventas\ClienteController;

use App\Http\Controllers\PackingListController;
use App\Http\Controllers\Logistica\UbicacionController;
use App\Http\Controllers\Logistica\ContenedorLpnController;
use App\Http\Controllers\Logistica\LpnContenidoController;
use App\Http\Controllers\Logistica\RecepcionController;
use App\Http\Controllers\Compras\OrdenCompraController;

use App\Http\Controllers\Inventario\KardexExportController;
use App\Http\Controllers\Logistica\FuncionesLPNController;

use App\Http\Controllers\DashboardController;
/*
|--------------------------------------------------------------------------
| CJ-MOTOS Public Routes
|--------------------------------------------------------------------------
*/
Route::redirect('/', '/login');
/*
|--------------------------------------------------------------------------
| CJ-MOTOS Protected Routes (Auth & Active Status)
|--------------------------------------------------------------------------
*/


Route::middleware(['auth', 'check_status'])->group(function () {  
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/cambiar-contrasena-obligatoria', [PasswordChangeController::class, 'show'])->name('password.force-change');
    Route::post('/cambiar-contrasena-obligatoria', [PasswordChangeController::class, 'update'])->name('password.update-forced');

    /**INVENTARIO:PRODUCTOS */
    Route::prefix('/inventario/productos')->name('productos.')->group(function () {
        Route::get('/', [ProductoController::class, 'index'])->name('index')->middleware('permission:productos.index');
        Route::get('/create', [ProductoController::class, 'create'])->name('create')->middleware('permission:productos.create');    
        Route::get('/{producto}/edit', [ProductoController::class, 'edit'])->name('edit-product')->middleware('permission:productos.edit');
        Route::post('/', [ProductoController::class, 'store'])->name('store')->middleware('permission:productos.store');
        Route::post('/{producto}', [ProductoController::class, 'update'])->name('update')->middleware('permission:productos.update');
        Route::get('/{codigo_barras}/detalle', [ProductoController::class, 'show'])->name('show');
        Route::patch('status-update/{producto}', [ProductoController::class, 'updateStatus'])->name('status-update')->middleware('permission:productos.status');
        Route::delete('{producto}', [ProductoController::class, 'delete'])->name('delete')->middleware('permission:productos.delete');
        Route::get('/trash', [ProductoController::class, 'trash'])->name('trash')->middleware('permission:productos.view-trash');
        Route::patch('{producto}/restore', [ProductoController::class, 'restore'])->name('restore')->middleware('permission:productos.restore');
        Route::delete('{producto}/force-delete', [ProductoController::class, 'forceDelete'])->name('force-delete')->middleware('permission:productos.force-delete'); 
    });
    /**INVENTARIO:UNIDADES FISICAS */
    Route::prefix('inventario/unidades-fisicas')->name('unidades-fisicas.')->group(function () {
        Route::get('/', [UnidadFisicaController::class, 'index'])->name('index')->middleware('permission:unidades-fisicas.index');
    });
    /**INVENTARIO:CATEGORIAS */
    //Notas: 
        // -Rutas Especiales (Trash & Audit) - Siempre antes de las rutas con {id}
        // -Middleware 'permission:categorias.*' está en el grupo para mayor comodidad
    Route::prefix('/inventario/categorias')->name('categorias.')->group(function () {
        Route::get('/', [CategoriaController::class, 'index'])->name('index')->middleware('permission:categorias.index');
        Route::get('Trash', [CategoriaController::class, 'trash'])->name('trash')->middleware('permission:categorias.view-trash');
        Route::patch('{categoria}/restore', [CategoriaController::class, 'restore'])->name('restore')->middleware('permission:categorias.restore');
        Route::delete('{categoria}/force-delete', [CategoriaController::class, 'forceDelete'])->name('force-delete')->middleware('permission:categorias.force-delete');
        Route::patch('{categoria}/status-update', [CategoriaController::class, 'updateStatus'])->name('status-update')->middleware('permission:categorias.status');
        Route::post('/', [CategoriaController::class, 'store'])->name('store')->middleware('permission:categorias.store');
        Route::put('{categoria}', [CategoriaController::class, 'update'])->name('update')->middleware('permission:categorias.update');
        Route::delete('{categoria}', [CategoriaController::class, 'delete'])->name('delete')->middleware('permission:categorias.delete');
    });
    /**INVENTARIO:MARCAS */
    Route::prefix('/inventario/marcas')->name('marcas.')->group(function () {
        Route::get('/', [MarcaController::class, 'index'])->name('index')->middleware('permission:marcas.index');
        Route::get('Trash', [MarcaController::class, 'trash'])->name('trash')->middleware('permission:marcas.view-trash');
        Route::patch('{marca}/restore', [MarcaController::class, 'restore'])->name('restore')->middleware('permission:marcas.restore');
        Route::delete('{marca}/force-delete', [MarcaController::class, 'forceDelete'])->name('force-delete')->middleware('permission:marcas.force-delete');
        Route::patch('{marca}/status-update', [MarcaController::class, 'updateStatus'])->name('status-update')->middleware('permission:marcas.status');
        Route::post('/', [MarcaController::class, 'store'])->name('store')->middleware('permission:marcas.store');
        Route::put('{marca}', [MarcaController::class, 'update'])->name('update')->middleware('permission:marcas.update');
        Route::delete('{marca}', [MarcaController::class, 'delete'])->name('delete')->middleware('permission:marcas.delete');
    });

    /**INVENTARIO:KARDEX */
    Route::prefix('inventario/kardex')->name('kardex.')->group(function () {
        Route::get('/', [KardexController::class, 'index'])->name('index')->middleware('permission:kardex.index');
        Route::get('/export', [KardexExportController::class, 'export'])->name('export')->middleware('permission:kardex.export');
        Route::get('/print', [KardexExportController::class, 'print'])->name('print')->middleware('permission:kardex.print');
    });

    /** INVENTARIO: AJUSTES DE STOCK */
    /* NOTA: AUN FALTA IMPLEMENTAR*/
    Route::prefix('inventario/ajustes-stock')->name('ajustes-stock.')->group(function () {
        Route::get('/', [AjusteInventarioController::class, 'index'])->name('index')->middleware('permission:ajustes-stock.index');
    });

    /** LOGISTICA Y ALMACEN */
    /**UBICACIONES */
    Route::prefix('/logistica/ubicaciones')->name('ubicaciones.')->group(function () {
        Route::get('/', [UbicacionController::class, 'index'])->name('index')->middleware('permission:ubicaciones.index');
        Route::get('/trash', [UbicacionController::class, 'trash'])->name('trash')->middleware('permission:ubicaciones.view-trash');
        Route::post('/', [UbicacionController::class, 'store'])->name('store')->middleware('permission:ubicaciones.store');
        Route::put('/{ubicacion}', [UbicacionController::class, 'update'])->name('update')->middleware('permission:ubicaciones.update');
        Route::delete('/{ubicacion}', [UbicacionController::class, 'delete'])->name('delete')->middleware('permission:ubicaciones.delete');
        Route::patch('/{ubicacion}/toggle-status', [UbicacionController::class, 'toggleStatus'])->name('toggle-status')->middleware('permission:ubicaciones.status');
        Route::get('/{ubicacion}/print-barcode', [UbicacionController::class, 'printBarcode'])->name('print-barcode');
        Route::patch('/{ubicacion}/restore', [UbicacionController::class, 'restore'])->name('restore')->middleware('permission:ubicaciones.restore');
        Route::delete('/{ubicacion}/force-delete', [UbicacionController::class, 'forceDelete'])->name('force-delete')->middleware('permission:ubicaciones.force-delete');
    });
    /**CARTONES LPN'S */
     Route::prefix('/logistica/contenedores-lpn')->name('contenedores-lpn.')->group(function () {
        Route::get('/', [ContenedorLpnController::class, 'index'])->name('index')->middleware('permission:contenedores-lpn.index');
        Route::post('/', [ContenedorLpnController::class, 'store'])->name('store')->middleware('permission:contenedores-lpn.store');
        Route::get('/{lpn:codigo_lpn}/detalle', [ContenedorLpnController::class, 'show'])->name('detalle')->middleware('permission:contenedores-lpn.show');
        Route::get('/{codigo_lpn}/packing-list', [PackingListController::class, 'generatePackingList'])->name('packing-list')->middleware('permission:contenedores-lpn.packing-list');        
    });
    /**CONSULTAR LPNS */
    Route::prefix('api/v1/lpn')->group(function () {
        Route::get('/exists', [LpnTrazabilidadController::class, 'exists']);
        Route::get('/{codigo}', [LpnTrazabilidadController::class, 'apiShow']);
        Route::get('/search/{term}', [LpnTrazabilidadController::class, 'search']);
    });

    /**Funciones LPN */
    // Route::prefix('/logistica/funciones-lpn')->name('funciones-lpn.')->group(function () {
    //     Route::get('/ubicar-lpn', [FuncionesLPNController::class, 'ubicarLPN'])->name('ubicar-lpn')->middleware('permission:funcion-lpn.ubicar');
    //     Route::get('/extraer-lpn', [FuncionesLPNController::class, 'extraerLPN'])->name('extraer-lpn')->middleware('permission:funcion-lpn.extraer');
    //     Route::get('/dividir-lpn', [FuncionesLPNController::class, 'dividirLPN'])->name('dividir-lpn')->middleware('permission:funcion-lpn.dividir');
    // });

    Route::prefix('/logistica/funciones-lpn')->name('funciones-lpn.')->group(function () {
        Route::get('/ubicar-lpn', [FuncionesLPNController::class, 'ubicarLPN'])->name('ubicar-lpn')->middleware('permission:funcion-lpn.ubicar');
        Route::get('/extraer-lpn', [FuncionesLPNController::class, 'extraerLPN'])->name('extraer-lpn')->middleware('permission:funcion-lpn.extraer');
        Route::get('/dividir-lpn', [FuncionesLPNController::class, 'dividirLPN'])->name('dividir-lpn')->middleware('permission:funcion-lpn.dividir');
        Route::post('/ubicar-lpn/ubicar', [FuncionesLPNController::class, 'storeUbicar'])->name('lpn.ubicar')->middleware('permission:funcion-lpn.ubicar');
        Route::post('/extraer-lpn/extraer', [FuncionesLPNController::class, 'storeExtraer'])->name('lpn.extraer')->middleware('permission:funcion-lpn.extraer');
        Route::post('/dividir-lpn/dividir', [FuncionesLPNController::class, 'storeDividir'])->name('lpn.dividir')->middleware('permission:funcion-lpn.dividir');
    });

    // Rutas API para Funciones LPN
    Route::prefix('/api/logistica')->name('api.logistica.')->group(function () {
        Route::get('/lpn/info/{codigo}', [FuncionesLPNController::class, 'getLpnInfo'])->name('lpn.info')->middleware('permission:funcion-lpn.ubicar|funcion-lpn.extraer|funcion-lpn.dividir');
        Route::get('/lpn/ubicaciones-disponibles', [FuncionesLPNController::class, 'getUbicacionesDisponibles'])->name('lpn.ubicaciones')->middleware('permission:funcion-lpn.ubicar|funcion-lpn.extraer');
        Route::get('/lpn/{id}/contenido', [FuncionesLPNController::class, 'getLpnContenido'])->name('lpn.contenido')->middleware('permission:funcion-lpn.extraer|funcion-lpn.dividir');
        Route::get('/ubicacion/info/{codigoBarras}', [FuncionesLPNController::class, 'getUbicacionInfo'])->name('ubicacion.info')->middleware('permission:funcion-lpn.ubicar');
        Route::get('/ubicacion/{id}/lpns', [FuncionesLPNController::class, 'getLpnsPorUbicacion'])->name('ubicacion.lpns')->middleware('permission:funcion-lpn.extraer');  
    });






    Route::prefix('/logistica/consultar-lpn')->name('consultar-lpn.')->group(function () {
        Route::get('/', [LpnTrazabilidadController::class, 'index'])->name('index')->middleware('permission:consultar-lpn.index');
        Route::get('/{lpn}', [LpnTrazabilidadController::class, 'show'])->name('show');
        Route::post('/consultar', [LpnTrazabilidadController::class, 'consultar'])->name('lpn.consultar');
    });
    /**CARGAR MERCADERIA */
    Route::prefix('/logistica/cargar')->name('cargar.')->group(function () {
        Route::get('/', [CargarController::class, 'index'])->name('index')->middleware('permission:cargar.index');
    });
    /**ASIGNACION DE LPN */
    Route::prefix('/logistica/asignar-lpn')->name('asignar-lpn.')->group(function () {
        Route::get('/', [AsignacionController::class, 'index'])->name('index')->middleware('permission:asignacion-lpn.index');
    });
    /**RECEPCION - AUXILIAR */
    Route::prefix('/logistica/recepcion')->name('recepcion.')->group(function () {
        Route::get('/', [RecepcionController::class, 'listaCompras'])->name('lista')->middleware('permission:recepcion.index');
        Route::get('/{compra}/empaquetar', [RecepcionController::class, 'index'])->name('index')->middleware('permission:recepcion.index');
        Route::get('/{compra}/detalle', [RecepcionController::class, 'showDetalle'])->name('detalle-completado');
        Route::post('/{numero_orden}/iniciar', [RecepcionController::class, 'iniciarRecepcion'])->name('iniciar');
        Route::post('/{numero_orden}/finalizar', [RecepcionController::class, 'finalizarRecepcion'])->name('finalizar');
        Route::post('/asignar-producto', [RecepcionController::class, 'asignarProducto'])->name('asignar-producto');
        Route::post('/asignar-vehiculo', [RecepcionController::class, 'asignarVehiculo'])->name('asignar-vehiculo');
        Route::delete('/asignacion/{id}', [RecepcionController::class, 'eliminarAsignacion'])->name('eliminar-asignacion');
    });
    /**RECEPCIONAR - OC */
    
    

    /**OPERACIONES  */
    /**ORDENES COMPRA */
    Route::prefix('/operaciones/ordenes-compras')->name('ordenes-compras.')->group(function () {
        Route::get('/', [OrdenCompraController::class, 'index'])->name('index')->middleware('permission:ordenesCompras.index');
        Route::get('/{numero_orden}/details-ordencompra', [OrdenCompraController::class, 'show'])->name('show')->middleware('permission:ordenesCompras.show');
        Route::get('{orden:numero_orden}/products', [OrdenCompraController::class, 'showProducts'])->name('showProducts')->middleware('permission:ordenesCompras.show');
        Route::get('/create', [OrdenCompraController::class, 'create'])->name('create')->middleware('permission:ordenesCompras.create');
        Route::post('/', [OrdenCompraController::class, 'store'])->name('store')->middleware('permission:ordenesCompras.create');
        Route::get('/{numero_orden}/edit', [OrdenCompraController::class, 'edit'])->name('edit')->middleware('permission:ordenesCompras.edit');
        Route::put('/{numero_orden}', [OrdenCompraController::class, 'update'])->name('update')->middleware('permission:ordenesCompras.update');
        Route::post('/{numero_orden}/send', [OrdenCompraController::class, 'enviarATransito'])->name('send')->middleware('permission:ordenesCompras.cambiar-estado');
        Route::post('/{numero_orden}/confirmar-enviar', [OrdenCompraController::class, 'Confirmar_Enviar'])->name('confirmar-enviar')->middleware('permission:ordenesCompras.cambiar-estado');
        Route::post('/{numero_orden}/cancelar', [OrdenCompraController::class, 'cancelar'])->name('cancelar')->middleware('permission:ordenesCompras.anular-oc');
        Route::get('/{orden:numero_orden}/importar-vehiculos', [OrdenCompraController::class, 'importarVehiculos'])->name('importar-vehiculos')->middleware('permission:ordenesCompras.import');
        Route::post('/{numero_orden}/importar-vehiculos', [OrdenCompraController::class, 'storeUnidades'])->name('storeUnidades')->middleware('permission:ordenesCompras.import');
        Route::post('/{numero_orden}/reception', [OrdenCompraController::class, 'iniciarRecepcion'])->name('reception')->middleware('permission:ordenesCompras.recepcionar');
        Route::get('/{numero_orden}/validar-recepcion', [OrdenCompraController::class, 'validarRecepcion'])->name('validar-recepcion')->middleware('permission:ordenesCompras.recepcionar');
        Route::post('/{numero_orden}/comfirmar-recepcion', [OrdenCompraController::class, 'comfirmarRecepcion'])->name('comfirmar-recepcion')->middleware('permission:ordenesCompras.recepcionar');
        Route::get('/{numero_orden}/packing-list', [PackingListController::class, 'desdeOCPorOrden'])->name('packing-list');
        Route::get('/{numero_orden}/unidades-recibidas', [OrdenCompraController::class, 'unidadesRecibidas'])->name('unidades-recibidas');
    });
    /**TRANFERENCIAS */
    Route::prefix('operaciones/transferencias')->name('transferencias.')->group(function () {
        Route::get('/', [TransferenciaController::class, 'index'])->name('index')->middleware('permission:transferencias.index');
        Route::get('/{codigo_transferencia}/show', [TransferenciaController::class, 'show'])->name('show')->middleware('permission:transferencias.show');
        Route::get('/create', [TransferenciaController::class, 'create'])->name('create')->middleware('permission:transferencias.create');         
        Route::post('/store', [TransferenciaController::class, 'store'])->name('store')->middleware('permission:transferencias.store');
        Route::get('/{codigo_transferencia}/cargar-transferencia', [TransferenciaController::class, 'cargarTransferencia'])->name('cargar_transferencia')->middleware('permission:transferencias.load-units');
        Route::get('/{codigo_transferencia}/buscar-lpn/{producto_id}/{codigo_lpn}', [TransferenciaController::class, 'buscarLpn'])->name('buscar_lpn');
        Route::post('/{codigo_transferencia}/guardar-carga', [TransferenciaController::class, 'guardarCarga'])->name('guardar_carga');
        Route::post('/{codigo_transferencia}/aprobar-solicitud', [TransferenciaController::class, 'aprobarSolicitud'])->name('aprobar_solicitud')->middleware('permission:transferencias.approve');
        Route::post('/{codigo_transferencia}/enviar-transferencia', [TransferenciaController::class, 'enviarTransferencia'])->name('enviar_transferencia');
        Route::post('/transferencias/{codigo_transferencia}/generar-guia', [TransferenciaController::class, 'generarGuia'])->name('generar-guia');
        Route::post('/{codigo_transferencia}/rechazar-solicitud', [TransferenciaController::class, 'rechazarSolicitud'])->name('rechazar-solicitud');
        Route::post('/{codigo_transferencia}/cancelar-transferencia', [TransferenciaController::class, 'cancelarTransferencia'])->name('cancelar-transferencia');
        Route::get('/transferencias/{codigo_transferencia}/packing-list', [TransferenciaController::class, 'packingList'])->name('packing-list');
        Route::post('/{codigo_transferencia}/iniciar-recepcion', [TransferenciaController::class, 'iniciarRecepcion'])->name('iniciar-recepcion');
        Route::get('/{codigo_transferencia}/recepcion', [TransferenciaController::class, 'recepcion'])->name('recepcion');
        Route::post('/{codigo_transferencia}/finalizar-recepcion', [TransferenciaController::class, 'finalizarRecepcion'])->name('finalizar-recepcion');
        Route::get('/{codigo_transferencia}/edit', [TransferenciaController::class, 'edit'])->name('edit');
        Route::put('/{codigo_transferencia}/update', [TransferenciaController::class, 'update'])->name('update');
    });
    
    Route::prefix('/operaciones/guias-remision')->name('guias-remision.')->group(function(){
        Route::get('/', [GuiaRemisionController::class, 'index'])->name('index')->middleware('permission:guias-remision.index');
        Route::post('/{guia}/enviar-sunat', [GuiaRemisionController::class, 'enviarSunat'])->name('enviar-sunat')->middleware('permission:guias-remision.enviar');
        Route::get('/{guia}/imprimir', [GuiaRemisionController::class, 'imprimir'])->name('imprimir')->middleware('permission:guias-remision.imprimir');
        Route::get('/{guia}/visualizar', [GuiaRemisionController::class, 'visualizar'])->name('visualizar')->middleware('permission:guias-remision.visualizar');
    });
   


    /** PERSONAS Y CONTACTOS */
    /*NOTA: MODULO FINALIZADO*/
    //CLIENTES
    Route::prefix('/personas/clientes')->name('clientes.')->group(function () {        
        Route::get('Trash', [ClienteController::class, 'trash'])->name('trash')->middleware('permission:clientes.view-trash');
        Route::patch('{cliente}/restore', [ClienteController::class, 'restore'])->name('restore')->middleware('permission:clientes.restore');
        Route::delete('{cliente}/force-delete', [ClienteController::class, 'forceDelete'])->name('force-delete')->middleware('permission:clientes.force-delete');
        Route::patch('{cliente}/status-update', [ClienteController::class, 'updateStatus'])->name('status-update')->middleware('permission:clientes.status');
        Route::get('/', [ClienteController::class, 'index'])->name('index')->middleware('permission:clientes.index');
        Route::get('/{cliente}/details', [ClienteController::class, 'show'])->name('show')->middleware('permission:clientes.show');
        Route::get('/create', [ClienteController::class, 'create'])->name('create')->middleware('permission:clientes.create');
        Route::get('/{cliente}/edit', [ClienteController::class, 'edit'])->name('edit')->middleware('permission:clientes.edit');
        Route::post('/', [ClienteController::class, 'store'])->name('store')->middleware('permission:clientes.store');
        Route::put('{cliente}', [ClienteController::class, 'update'])->name('update')->middleware('permission:clientes.update');
        Route::delete('{cliente}', [ClienteController::class, 'delete'])->name('delete')->middleware('permission:clientes.delete');
    });

    //PROVEEDORES
    Route::prefix('/personas/proveedores')->name('proveedores.')->group(function () {
        Route::get('Trash', [ProveedorController::class, 'trash'])->name('trash')->middleware('permission:proveedores.view-trash');
        Route::patch('{proveedor}/restore', [ProveedorController::class, 'restore'])->name('restore')->middleware('permission:proveedores.restore');
        Route::delete('{proveedor}/force-delete', [ProveedorController::class, 'forceDelete'])->name('force-delete')->middleware('permission:proveedores.force-delete');
        Route::patch('{proveedor}/status-update', [ProveedorController::class, 'updateStatus'])->name('status-update')->middleware('permission:proveedores.status');
        Route::get('/', [ProveedorController::class, 'index'])->name('index')->middleware('permission:proveedores.index');
        Route::get('/{proveedor:slug}/details', [ProveedorController::class, 'show'])->name('show')->middleware('permission:proveedores.show');
        Route::get('/create', [ProveedorController::class, 'create'])->name('create')->middleware('permission:proveedores.create');
        Route::get('/{proveedor:slug}/edit', [ProveedorController::class, 'edit'])->name('edit')->middleware('permission:proveedores.edit');
        Route::post('/', [ProveedorController::class, 'store'])->name('store')->middleware('permission:proveedores.store');
        Route::put('{proveedor:slug}/update', [ProveedorController::class, 'update'])->name('update')->middleware('permission:proveedores.update');
        Route::delete('{proveedor:slug}', [ProveedorController::class, 'delete'])->name('delete')->middleware('permission:proveedores.delete');
    });

    //usuarios
    Route::prefix('/personas/usuarios')->name('usuarios.')->group(function () {
        Route::get('Trash', [UsuarioController::class, 'trash'])->name('trash')->middleware('permission:usuarios.view-trash');
        Route::patch('{usuario}/restore', [UsuarioController::class, 'restore'])->name('restore')->middleware('permission:usuarios.restore');
        Route::delete('{usuario}/force-delete', [UsuarioController::class, 'forceDelete'])->name('force-delete')->middleware('permission:usuarios.force-delete');
        Route::patch('{usuario}/status-update', [UsuarioController::class, 'updateStatus'])->name('status-update')->middleware('permission:usuarios.status');
        Route::get('/', [UsuarioController::class, 'index'])->name('index')->middleware('permission:usuarios.view');
        Route::post('/', [UsuarioController::class, 'store'])->name('store')->middleware('permission:usuarios.store');
        Route::put('{usuario}', [UsuarioController::class, 'update'])->name('update')->middleware('permission:usuarios.update');
        Route::delete('{usuario}', [UsuarioController::class, 'delete'])->name('delete')->middleware('permission:usuarios.delete');
        Route::post('{usuario}/reset-password', [UsuarioController::class, 'resetPassword'])->name('reset-password')->middleware('permission:usuarios.reset-password');
    });

    /** CONFIGURACION DEL SISTEMA */
    /*NOTA: MODULO FINALIZADO*/
    //sucursales
    Route::prefix('/settings/sucursales')->name('sucursales.')->group(function () {
        // Rutas Especiales (Trash & Audit) - Siempre antes de las rutas con {id}
        Route::get('Trash', [SucursalController::class, 'trash'])->name('trash')->middleware('permission:sucursales.trash');
        Route::get('/', [SucursalController::class, 'index'])->name('index')->middleware('permission:sucursales.index');
        // Acciones(Restauracion/Eliminacion Fisica/Actualización de estado/Actualización de datos)
        Route::patch('{sucursal}/restore', [SucursalController::class, 'restore'])->name('restore')->middleware('permission:sucursales.restore');
        Route::delete('{sucursal}/force-delete', [SucursalController::class, 'forceDelete'])->name('force-delete')->middleware('permission:sucursales.force-delete');
        Route::patch('{sucursal}/status-update', [SucursalController::class, 'updateStatus'])->name('status-update')->middleware('permission:sucursales.update-status');
        // CRUD Básico
        Route::post('/', [SucursalController::class, 'store'])->name('store')->middleware('permission:sucursales.store');
        Route::put('{sucursal}', [SucursalController::class, 'update'])->name('update')->middleware('permission:sucursales.update');
        Route::delete('{sucursal}', [SucursalController::class, 'destroy'])->name('destroy')->middleware('permission:sucursales.destroy');
        
    });
    //Roles y Permisos
    Route::prefix('/settings/roles-permisos')->name('roles-permisos.')->group(function () {
            Route::get('/', [RolePermissionController::class, 'index'])->name('index')->middleware('permission:roles-permisos.index');
            Route::post('/', [RolePermissionController::class, 'store'])->name('store')->middleware('permission:roles-permisos.create');
            Route::delete('bulk-destroy', [RolePermissionController::class, 'bulkDestroy'])->name('bulk-destroy')->middleware('permission:roles-permisos.destroy');
            Route::post('/{role}', [RolePermissionController::class, 'update'])->name('update')->middleware('permission:roles-permisos.update');
            Route::delete('/{role}', [RolePermissionController::class, 'destroy'])->name('destroy')->middleware('permission:roles-permisos.destroy');
    });
    

});

    




require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
