<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;

class GuiaRemision extends Model
{
    protected $table = 'guias_remision';

    protected $fillable = [
        'transferencia_id',
        'sucursal_origen_id',
        'sucursal_destino_id',
        'serie',
        'numero',
        'fecha_emision',
        'fecha_inicio_traslado',
        'transportista_ruc',
        'transportista_razon_social',
        'conductor_dni',
        'conductor_nombre',
        'conductor_licencia',
        'vehiculo_placa',
        'estado_sunat',
        'descripcion_sustento',
        'created_by',
        'updated_by',
        'deleted_by',
        'created_at',
        'updated_at',
        'deleted_at',
    ];

    // Auditoria
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por(){ return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    // Relaciones
    public function transferencia() { return $this->belongsTo(Transferencia::class, 'transferencia_id'); }
    public function sucursalOrigen() { return $this->belongsTo(Sucursal::class, 'sucursal_origen_id'); }
    public function sucursalDestino() { return $this->belongsTo(Sucursal::class, 'sucursal_destino_id'); }

    // Spatie ActivityLog
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Guia de Remision');
    }

    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $descripcion = [
            'created'      => 'ha sido creado',
            'updated'      => 'ha sido actualizado',
            'deleted'      => 'ha sido enviado a la papelera',
            'restored'     => 'ha sido restaurado',
            'forceDeleted' => 'ha sido eliminado permanentemente',
        ];

        $descripcion = $descripcion[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "La guia de remision " . $this->codigo_transferencia . " " . $descripcion . ".";
    }
}
