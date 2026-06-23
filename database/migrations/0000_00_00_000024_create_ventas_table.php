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
        Schema::create('ventas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales');
            $table->foreignId('cliente_id')->constrained('clientes');
            $table->foreignId('vendedor_id')->constrained('users');
            
            $table->enum('tipo_comprobante', ['BOLETA', 'FACTURA', 'NOTA_VENTA'])->default('BOLETA');
            $table->string('serie_comprobante', 10);
            $table->string('numero_comprobante', 20);
            $table->dateTime('fecha_emision');
            
            // CAMPOS PARA CONCESIONARIA 
            $table->enum('tipo_venta', ['contado', 'credito', 'leasing'])->default('contado');
            $table->decimal('comision_vendedor', 12, 2)->default(0)->comment('Comisión para el vendedor');
            
            // Campos para crédito / leasing
            $table->integer('cuotas')->nullable()->comment('Número de cuotas (solo crédito/leasing)');
            $table->decimal('tasa_interes_mensual', 5, 2)->nullable()->comment('Tasa interés mensual %');
            $table->decimal('monto_cuota', 12, 2)->nullable()->comment('Monto por cuota');
            $table->date('fecha_primer_pago')->nullable();
            
            // Campos financieros
            $table->decimal('porcentaje_igv', 5, 2)->default(18.00);
            $table->decimal('subtotal', 12, 2);
            $table->decimal('igv_total', 12, 2);
            $table->decimal('total', 12, 2);
            
            $table->enum('estado', ['PAGADO', 'PENDIENTE', 'ANULADO'])->default('PAGADO');
            $table->enum('metodo_pago', ['EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'CREDITO'])->default('EFECTIVO');
            
            // SUNAT 
            $table->enum('estado_sunat', ['PENDIENTE', 'ACEPTADO', 'RECHAZADO', 'REGULARIZADO'])->default('PENDIENTE');
            $table->string('sunat_ticket_cdr')->nullable()->comment('Código o ticket de respuesta SUNAT/OSE');
            $table->text('sunat_descripcion_error')->nullable();
            
            // AUDITORÍA 
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            // RESTRICCIONES 
            $table->unique(['tipo_comprobante', 'serie_comprobante', 'numero_comprobante'], 'venta_voucher_unique');
            
            // ÍNDICES 
            $table->index(['tipo_venta', 'estado']);
            $table->index('fecha_emision');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ventas');
    }
};
