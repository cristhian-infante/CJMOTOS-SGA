<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('kardex', function (Blueprint $table) {
            $table->id();
            $table->foreignId('producto_id')->constrained('productos');
            $table->foreignId('sucursal_id')->constrained('sucursales');
            $table->foreignId('lote_id')->nullable()->constrained('lotes')->nullOnDelete();
            $table->foreignId('unidad_fisica_id')->nullable()->constrained('unidad_fisicas')->nullOnDelete();
            // ECONOMICA
            $table->decimal('costo_unitario', 12, 2)->default(0)->comment('Costo de valoración en almacén');
            $table->decimal('precio_operacion', 12, 2)->default(0)->comment('Precio comercial de la transacción');
            $table->decimal('valor_total_movimiento', 12, 2)->default(0)->comment('Cantidad * Costo Unitario');
            $table->enum('tipo_movimiento', [
                'ENTRADA_COMPRA', 
                'SALIDA_VENTA', 
                'TRANSFERENCIA_ENTRADA', 
                'TRANSFERENCIA_SALIDA', 
                'AJUSTE_INVENTARIO',
                'DEVOLUCON_CLIENTE',
                'DEVOLUCION_PROVEEDOR'
            ]);
            $table->decimal('cantidad', 12, 4);
            $table->decimal('stock_anterior', 12, 4);
            $table->decimal('stock_nuevo', 12, 4);
            $table->dateTime('fecha_movimiento')->useCurrent();
            $table->nullableMorphs('referencia'); 
            //Auditores
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['producto_id', 'sucursal_id', 'tipo_movimiento']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('kardex');
    }
};
