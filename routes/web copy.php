<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\General\SucursalController;
use App\Http\Controllers\Auth\PasswordChangeController;
use App\Http\Controllers\Inventario\CategoriaController;
use App\Http\Controllers\Settings\RolePermissionController;
use App\Http\Controllers\Personas\UsuarioController;
use App\Http\Controllers\Inventario\MarcaController;
use App\Http\Controllers\Compras\ProveedorController;
use App\Http\Controllers\Ventas\ClienteController;
use App\Http\Controllers\Inventario\ProductoController;
use App\Http\Controllers\Inventario\UnidadFisicaController;
use App\Http\Controllers\PackingListController;
use App\Http\Controllers\Logistica\UbicacionController;
use App\Http\Controllers\Logistica\ContenedorLpnController;
use App\Http\Controllers\Logistica\LpnContenidoController;
use App\Http\Controllers\Logistica\RecepcionController;
use App\Http\Controllers\Compras\OrdenCompraController;
use App\Http\Controllers\Inventario\KardexController;
use App\Http\Controllers\Inventario\KardexExportController;
use App\Http\Controllers\Logistica\TransferenciaController;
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
    Route::get('dashboard', fn() => Inertia::render('dashboard'))->name('dashboard');    
    Route::get('/cambiar-contrasena-obligatoria', [PasswordChangeController::class, 'show'])->name('password.force-change');
    Route::post('/cambiar-contrasena-obligatoria', [PasswordChangeController::class, 'update'])->name('password.update-forced');

   /** MENU INVENTARIO */

    // 1° PRODUCTOS (Catálogo)
    Route::prefix('/inventario/productos')->name('productos.')->group(function () {
        Route::get('/', [ProductoController::class, 'index'])->name('index');
        Route::get('trash', [ProductoController::class, 'trash'])->name('trash');
        Route::get('/{producto:slug}/detailProduct', [ProductoController::class, 'show'])->name('show');

        Route::get('/create-product', [ProductoController::class, 'create'])->name('create');
        Route::post('/', [ProductoController::class, 'store'])->name('store');
        Route::put('{producto}', [ProductoController::class, 'update'])->name('update');
        Route::get('/{producto:slug}/edit-product', [ProductoController::class, 'edit'])->name('edit-product');
        Route::delete('{producto}', [ProductoController::class, 'destroy'])->name('destroy');
        Route::patch('{producto}/restore', [ProductoController::class, 'restore'])->name('restore');
        Route::delete('{producto}/force-delete', [ProductoController::class, 'forceDelete'])->name('force-delete');
        Route::patch('{producto}/status-update', [ProductoController::class, 'updateStatus'])->name('status-update');

        // ESPECIFICACIONES (Aquí sí van las rutas de ficha técnica)
        Route::prefix('ficha-tecnica')->name('especificaciones.')->group(function () {
            Route::get('/{producto:slug}/edit', [ProductoController::class, 'editFichaTecnica'])->name('edit');
            Route::post('/{producto:slug}', [ProductoController::class, 'storeFichaTecnica'])->name('store');
            Route::put('/{producto:slug}', [ProductoController::class, 'updateFichaTecnica'])->name('update');
        });
    });

    // 2. INVENTARIO DINÁMICO (Stock y Series)
    // Route::prefix('inventario/unidades-fisicas')->name('unidades-fisicas.')->group(function () {
    //     Route::get('/create', [UnidadFisicaController::class, 'create'])->name('create');
    //     Route::post('/', [UnidadFisicaController::class, 'store'])->name('store');
    //     Route::patch('update/{unidadFisica}', [UnidadFisicaController::class, 'update'])->name('update');
    //     Route::delete('delete/{unidadFisica}', [UnidadFisicaController::class, 'destroy'])->name('destroy');
    // });

    // 3° CATEGORIAS
    Route::prefix('/inventario/categorias')->name('categorias.')->group(function () {
        // Rutas Especiales (Trash & Audit) - Siempre antes de las rutas con {id}
        Route::get('Trash', [CategoriaController::class, 'trash'])->name('trash');
        Route::get('/', [CategoriaController::class, 'index'])->name('index');
        // Acciones(Restauracion/Eliminacion Fisica/Actualización de estado)
        Route::patch('{categoria}/restore', [CategoriaController::class, 'restore'])->name('restore');
        Route::delete('{categoria}/force-delete', [CategoriaController::class, 'forceDelete'])->name('force-delete');
        Route::patch('{categoria}/status-update', [CategoriaController::class, 'updateStatus'])->name('status-update');
        // CRUD Básico
        Route::post('/', [CategoriaController::class, 'store'])->name('store');
        Route::put('{categoria}', [CategoriaController::class, 'update'])->name('update');
        Route::delete('{categoria}', [CategoriaController::class, 'destroy'])->name('destroy');
    });

    //4° MARCAS
    Route::prefix('/inventario/marcas')->name('marcas.')->group(function () {
        // Rutas Especiales (Trash & Audit) - Siempre antes de las rutas con {id}
        Route::get('Trash', [MarcaController::class, 'trash'])->name('trash');
        Route::get('/', [MarcaController::class, 'index'])->name('index');
        // Acciones(Restauracion/Eliminacion Fisica/Actualización de estado)
        Route::patch('{marca}/restore', [MarcaController::class, 'restore'])->name('restore');
        Route::delete('{marca}/force-delete', [MarcaController::class, 'forceDelete'])->name('force-delete');
        Route::patch('{marca}/status-update', [MarcaController::class, 'updateStatus'])->name('status-update');
        // CRUD Básico
        Route::post('/', [MarcaController::class, 'store'])->name('store');
        Route::put('{marca}', [MarcaController::class, 'update'])->name('update');
        Route::delete('{marca}', [MarcaController::class, 'destroy'])->name('destroy');
    });

    /** MENU OPERACIONES */
    

    Route::prefix('/logistica/recepcion')->name('recepcion.')->group(function () {
        Route::get('/', [RecepcionController::class, 'listaCompras'])->name('lista');
        Route::get('/{compra}/empaquetar', [RecepcionController::class, 'index'])->name('index');
        Route::get('/{compra}/detalle', [RecepcionController::class, 'showDetalle'])->name('detalle-completado');
        Route::post('/{numero_orden}/iniciar', [RecepcionController::class, 'iniciarRecepcion'])->name('iniciar');
        Route::post('/{numero_orden}/finalizar', [RecepcionController::class, 'finalizarRecepcion'])->name('finalizar');
        Route::post('/asignar-producto', [RecepcionController::class, 'asignarProducto'])->name('asignar-producto');
        Route::post('/asignar-vehiculo', [RecepcionController::class, 'asignarVehiculo'])->name('asignar-vehiculo');
        Route::delete('/asignacion/{id}', [RecepcionController::class, 'eliminarAsignacion'])->name('eliminar-asignacion');
    });

    

    Route::prefix('/logistica/ubicaciones')->name('ubicaciones.')->group(function () {
        Route::get('/', [UbicacionController::class, 'index'])->name('index');
        Route::get('/trash', [UbicacionController::class, 'trash'])->name('trash');
        Route::post('/', [UbicacionController::class, 'store'])->name('store');
        Route::put('/{ubicacion}', [UbicacionController::class, 'update'])->name('update');
        Route::delete('/{ubicacion}', [UbicacionController::class, 'destroy'])->name('destroy');
        Route::patch('/{ubicacion}/toggle-status', [UbicacionController::class, 'toggleStatus'])->name('toggle-status');
        Route::get('/{ubicacion}/print-barcode', [UbicacionController::class, 'printBarcode'])->name('print-barcode');
        Route::patch('/{ubicacion}/restore', [UbicacionController::class, 'restore'])->name('restore');
        Route::delete('/{ubicacion}/force-delete', [UbicacionController::class, 'forceDelete'])->name('force-delete');
    });

    //CAJAS LPN
    Route::prefix('/logistica/contenedores-lpn')->name('contenedores-lpn.')->group(function () {
        Route::get('/', [ContenedorLpnController::class, 'index'])->name('index');
        Route::post('/', [ContenedorLpnController::class, 'store'])->name('store');
        Route::get('/{lpn:codigo_lpn}/detalle', [ContenedorLpnController::class, 'show'])->name('detalle');
        Route::get('/{codigo_lpn}/packing-list', [PackingListController::class, 'generatePackingList'])->name('packing-list');        
    });

    //ASIGNACIÓN LPN
    Route::prefix('/logistica/asignar-lpn')->name('asignar-lpn.')->group(function () {
        Route::get('/', [LpnContenidoController::class, 'index'])->name('index');
        Route::post('/', [LpnContenidoController::class, 'asignar'])->name('store');
        Route::get('/buscar-lpn/{codigo}', [LpnContenidoController::class, 'buscarLpn'])->name('buscar-lpn');
        Route::get('/buscar-producto/{codigo}', [LpnContenidoController::class, 'buscarProducto'])->name('buscar-producto');
        Route::get('/producto/{productoId}/lotes-disponibles', [LpnContenidoController::class, 'buscarLotesDisponibles'])->name('producto.lotes');
    });



    /**MENÚ SETTINGS */
    

    

    /**MENÚ PERSONAS */
    //usuarios
    Route::prefix('/personas/usuarios')->name('usuarios.')->group(function () {
        // Rutas Especiales (Trash & Audit)
        Route::get('Trash', [UsuarioController::class, 'trash'])->name('trash');
        // Acciones(Restauracion/Eliminacion Fisica/Actualización de estado)
        Route::patch('{usuario}/restore', [UsuarioController::class, 'restore'])->name('restore');
        Route::delete('{usuario}/force-delete', [UsuarioController::class, 'forceDelete'])->name('force-delete');
        Route::patch('{usuario}/status-update', [UsuarioController::class, 'updateStatus'])->name('status-update');
        // CRUD Básico
        Route::get('/', [UsuarioController::class, 'index'])->name('index')->middleware('permission:usuarios.view');
        Route::post('/', [UsuarioController::class, 'store'])->name('store');
        Route::put('{usuario}', [UsuarioController::class, 'update'])->name('update');
        Route::delete('{usuario}', [UsuarioController::class, 'destroy'])->name('destroy');
        Route::post('{usuario}/reset-password', [UsuarioController::class, 'resetPassword'])->name('reset-password');
    });

    //Proveedores
    Route::prefix('/personas/proveedores')->name('proveedores.')->group(function () {
        // Rutas Especiales (Trash & Audit)
        Route::get('Trash', [ProveedorController::class, 'trash'])->name('trash');
        // Acciones(Restauracion/Eliminacion Fisica/Actualización de estado)
        Route::patch('{proveedor}/restore', [ProveedorController::class, 'restore'])->name('restore');
        Route::delete('{proveedor}/force-delete', [ProveedorController::class, 'forceDelete'])->name('force-delete');
        Route::patch('{proveedor}/status-update', [ProveedorController::class, 'updateStatus'])->name('status-update');
        // CRUD Básico
        Route::get('/', [ProveedorController::class, 'index'])->name('index')->middleware('permission:proveedores.view');
        Route::get('/{proveedor:slug}/details', [ProveedorController::class, 'show'])->name('show')->middleware('permission:proveedores.show');
        Route::get('/create', [ProveedorController::class, 'create'])->name('create')->middleware('permission:proveedores.create');
        Route::get('/{proveedor:slug}/edit', [ProveedorController::class, 'edit'])->name('edit')->middleware('permission:proveedores.edit');
        Route::post('/', [ProveedorController::class, 'store'])->name('store');
        Route::put('{proveedor:slug}/update', [ProveedorController::class, 'update'])->name('update');
        Route::delete('{proveedor:slug}', [ProveedorController::class, 'destroy'])->name('destroy');
    });

    // CLIENTES
    Route::prefix('/personas/clientes')->name('clientes.')->group(function () {
        // Rutas Especiales (Trash & Audit)
        Route::get('Trash', [ClienteController::class, 'trash'])->name('trash');
        // Acciones(Restauracion/Eliminacion Fisica/Actualización de estado)
        Route::patch('{cliente}/restore', [ClienteController::class, 'restore'])->name('restore');
        Route::delete('{cliente}/force-delete', [ClienteController::class, 'forceDelete'])->name('force-delete');
        Route::patch('{cliente}/status-update', [ClienteController::class, 'updateStatus'])->name('status-update');
        // CRUD Básico
        Route::get('/', [ClienteController::class, 'index'])->name('index')->middleware('permission:clientes.view');
        Route::get('/{cliente}/details', [ClienteController::class, 'show'])->name('show')->middleware('permission:clientes.show');
        Route::get('/create', [ClienteController::class, 'create'])->name('create')->middleware('permission:clientes.create');
        Route::get('/{cliente}/edit', [ClienteController::class, 'edit'])->name('edit')->middleware('permission:clientes.edit');
        Route::post('/', [ClienteController::class, 'store'])->name('store');
        Route::put('{cliente}', [ClienteController::class, 'update'])->name('update');
        Route::delete('{cliente}', [ClienteController::class, 'destroy'])->name('destroy');
    });







 /**RUTAS ORDENADAS HACIA ABAJO  */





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

    /**Kardex */
    Route::prefix('inventario/kardex')->name('kardex.')->group(function () {
        Route::get('/', [KardexController::class, 'index'])->name('index');
        Route::get('/export', [KardexExportController::class, 'export'])->name('export');
        Route::get('/print', [KardexExportController::class, 'print'])->name('print');
    });

    /**UNIDADES FISICAS (VEHÍCULOS) */
    Route::prefix('inventario/unidades-fisicas')->name('unidades-fisicas.')->group(function () {
        Route::get('/', [UnidadFisicaController::class, 'index'])->name('index');        
    });

    /**TRANSFERENCIAS */
    Route::prefix('logistica/transferencias')->name('transferencias.')->group(function () {
        Route::get('/', [TransferenciaController::class, 'index'])->name('index');   
        Route::get('/{codigo_transferencia}/view', [TransferenciaController::class, 'view'])->name('view');         
        Route::get('/create', [TransferenciaController::class, 'create'])->name('create');
        Route::get('/{codigo_transferencia}/cargar_unidades', [TransferenciaController::class, 'cargarUnidades'])->name('cargar_unidades');
        Route::post('/create', [TransferenciaController::class, 'store'])->name('store');
        Route::post('/{codigo_transferencia}/aprobar', [TransferenciaController::class, 'aprobar'])->name('aprobar');
        Route::post('/{codigo_transferencia}/cancelar', [TransferenciaController::class, 'cancelar'])->name('cancelar');
        
    });





    //Roles y Permisos
    Route::prefix('/settings/roles-permisos')->name('roles-permisos.')->group(function () {
            Route::get('/', [RolePermissionController::class, 'index'])->name('index')->middleware('permission:roles-permisos.index');
            Route::post('/', [RolePermissionController::class, 'store'])->name('store')->middleware('permission:roles-permisos.create');
            Route::delete('bulk-destroy', [RolePermissionController::class, 'bulkDestroy'])->name('bulk-destroy')->middleware('permission:roles-permisos.destroy');
            Route::post('/{role}', [RolePermissionController::class, 'update'])->name('update')->middleware('permission:roles-permisos.update');
            Route::delete('/{role}', [RolePermissionController::class, 'destroy'])->name('destroy')->middleware('permission:roles-permisos.destroy');
    });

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



});

    




require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
