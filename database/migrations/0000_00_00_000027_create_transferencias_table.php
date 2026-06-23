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
        Schema::create('transferencias', function (Blueprint $table) {
            $table->id();
            $table->string('codigo_transferencia')->unique();
            
            // SUCURSALES - Nombres actualizados
            $table->foreignId('sucursal_con_stock_id')->constrained('sucursales')->comment('Sucursal que tiene/provee el stock');
            $table->foreignId('sucursal_sin_stock_id')->constrained('sucursales')->comment('Sucursal que recibe el stock');
            $table->foreignId('sucursal_solicitante_id')->nullable()->constrained('sucursales')->comment('Sucursal que realiza la solicitud (solo para tipo_solicitud=SOLICITUD)');
            
            // ESTADO Y SEGUIMIENTO
            $table->enum('estado', ['pendiente','aprobado','en_picking', 'cargado', 'en_ruta', 'en_recepcion', 'recibido', 'cancelado'])->default('pendiente');
            $table->dateTime('fecha_cargado')->nullable();
            $table->dateTime('fecha_envio')->nullable();
            $table->dateTime('fecha_recepcion')->nullable();

            // TIPO Y MOTIVO
            $table->enum('motivo', ['reposicion', 'venta', 'traslado', 'devolucion', 'otro'])->default('reposicion');
            $table->enum('tipo_solicitud', ['ENVIO', 'SOLICITUD'])->default('ENVIO');
            
            // CAMPOS ESPECÍFICOS PARA SOLICITUDES
            $table->foreignId('solicitado_por')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('aprobado_por')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('rechazado_por')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('cargado_por')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('enviado_por')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('recibido_por')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('cancelado_por')->nullable()->constrained('users')->nullOnDelete();
            
            $table->dateTime('fecha_cancelacion')->nullable();
            $table->dateTime('fecha_solicitud')->nullable();
            $table->dateTime('fecha_aprobacion')->nullable(); 
            $table->dateTime('fecha_rechazo')->nullable();           

            $table->date('fecha_requerida')->nullable()->comment('Fecha en que se necesita la transferencia');
            $table->text('motivo_rechazo')->nullable();
            $table->text('motivo_cancelacion')->nullable();
            
            // OBSERVACIONES GENERALES
            $table->string('observaciones')->nullable();
            
            // AUDITORES
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            
            // ÍNDICES ACTUALIZADOS con los nuevos nombres de columnas
            $table->index(['codigo_transferencia', 'estado']);
            $table->index(['sucursal_con_stock_id', 'estado']);           // ✅ Cambiado
            $table->index(['sucursal_sin_stock_id', 'estado', 'tipo_solicitud']); // ✅ Cambiado
            $table->index(['sucursal_solicitante_id', 'estado']);         // ✅ Nuevo índice
            $table->index(['solicitado_por', 'estado']);
            $table->index(['aprobado_por', 'fecha_aprobacion']);
            $table->index(['fecha_solicitud', 'fecha_requerida']);
            $table->index('tipo_solicitud');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transferencias');
    }
};
