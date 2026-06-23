<?php

namespace Database\Seeders;

use App\Models\Auth\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

use Database\Seeders\PermissionTableSeeder;
use Database\Seeders\RoleTableSeeder;
use Database\Seeders\SucursalesTableSeeder;
use Database\Seeders\UsuarioTableSeeder;
use Database\Seeders\CategoriasTableSeeder;
use Database\Seeders\MarcasTableSeeder;
use Database\Seeders\ProveedoresTableSeeder;
use Database\Seeders\ClientesTableSeeder;
use Database\Seeders\ProductosTableSeeder;
use Database\Seeders\ProductoEspecificacionesTableSeeder;
use Database\Seeders\UbicacionesTableSeeder;
use Database\Seeders\UnidadFisicasTableSeeder;
use Database\Seeders\LotesTableSeeder;
use Database\Seeders\MetodoPadoTable;
use Database\Seeders\ComprasTableSeeder;
use Database\Seeders\CompraDetallesTableSeeder;
use Database\Seeders\PagosRealizados;
use Database\Seeders\LoteSucursalesTableSeeder;
use Database\Seeders\KardexTableSeeder;
use Database\Seeders\TransferenciaTableSeeder;
use Database\Seeders\TransferenciaDetallesTableSeeder;
use Database\Seeders\ContenedorLpnTableSeeder;
use Database\Seeders\LpnContenidoTableSeeder;
use Database\Seeders\GuiaRemisionTableSeeder;
use Database\Seeders\AjusteStockTableSeeder;
use Database\Seeders\VentaTableSeeder;
use Database\Seeders\VentaDetalleTableSeeder;
use Database\Seeders\ProductoStocksTableSeeder;
use Database\Seeders\MotivosCancelacionSeederTable;
use Database\Seeders\LpnTrazabilidadTableSeeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();
         $this->call([
            // ========== TABLAS BASE ==========
            PermissionTableSeeder::class,
            RoleTableSeeder::class,
            SucursalesTableSeeder::class,            
            UsuarioTableSeeder::class,
            CategoriasTableSeeder::class,
            MarcasTableSeeder::class,
            
            // ========== PRODUCTOS ==========
            ProductosTableSeeder::class,
            ProductoEspecificacionesTableSeeder::class,
            
            // ========== CLIENTES Y PROVEEDORES ==========
            ClientesTableSeeder::class,
            ProveedoresTableSeeder::class,
            
            // ========== COMPRAS ==========
            MotivosCancelacionSeederTable::class,
            MetodoPadoTable::class,
            ComprasTableSeeder::class,
            LotesTableSeeder::class,
            CompraDetallesTableSeeder::class,
            PagosRealizados::class,
            
            // ========== INVENTARIO ==========
            UbicacionesTableSeeder::class,
            UnidadFisicasTableSeeder::class,
            //ProductoStocksTableSeeder::class,
            
            // ========== CONTENEDORES (NOMBRE CORREGIDO) ==========
            ContenedorLpnTableSeeder::class,        
            LpnContenidoTableSeeder::class,         
            
            // ========== TRANSFERENCIAS ==========
            TransferenciasTableSeeder::class,
            TransferenciaDetallesTableSeeder::class, 
            LpnTrazabilidadTableSeeder::class,
            // ========== VENTAS ==========
            VentaTableSeeder::class,
            VentaDetalleTableSeeder::class, 
            
            // ========== GUÍAS Y AJUSTES ==========
            GuiaRemisionTableSeeder::class,
            AjusteStockTableSeeder::class,
            
            // ========== KARDEX ==========
            KardexTableSeeder::class,
        ]);
    }
}
