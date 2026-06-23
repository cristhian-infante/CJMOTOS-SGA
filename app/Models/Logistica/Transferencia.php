<?php

namespace App\Models\Logistica;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\Traits\HasActivity;
use Spatie\Activitylog\LogOptions;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Auth\User;
use App\Models\General\Sucursal;
use App\Models\Logistica\DetalleTransferencia;

class Transferencia extends Model
{
    use LogsActivity, SoftDeletes;
    
    protected $table = 'transferencias';

    protected $fillable = [
        'codigo_transferencia',
        'sucursal_con_stock_id',
        'sucursal_sin_stock_id',
        'sucursal_solicitante_id',
        'estado',
        'fecha_cargado',     
        'fecha_envio',    
        'fecha_recepcion',    
        'motivo',
        'tipo_solicitud',
        'solicitado_por',
        'aprobado_por',
        'rechazado_por',
        'cargado_por',       
        'enviado_por',       
        'recibido_por', 
        'cancelado_por',
        'fecha_solicitud',
        'fecha_aprobacion',
        'fecha_rechazo',
        'fecha_requerida',
        'fecha_cancelacion',
        'motivo_rechazo',
        'motivo_cancelacion',
        'observaciones',
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    //Auditoria
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por(){ return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    //Relaciones
    public function sucursalConStock() { return $this->belongsTo(Sucursal::class, 'sucursal_con_stock_id'); }
    public function sucursalSinStock() { return $this->belongsTo(Sucursal::class, 'sucursal_sin_stock_id'); }
    public function sucursalSolicitante() { return $this->belongsTo(Sucursal::class, 'sucursal_solicitante_id'); }
    public function detalleTransferencia() { return $this->hasMany(DetalleTransferencia::class); }    
    public function solicitante() { return $this->belongsTo(User::class, 'solicitado_por'); }
    public function aprobador() { return $this->belongsTo(User::class, 'aprobado_por'); }
    public function rechazado_por() { return $this->belongsTo(User::class, 'rechazado_por'); }
    public function cargado_por() { return $this->belongsTo(User::class, 'cargado_por'); }
    public function enviado_por() { return $this->belongsTo(User::class, 'enviado_por'); }
    public function recibido_por() { return $this->belongsTo(User::class, 'recibido_por'); }
    public function cancelado_por() { return $this->belongsTo(User::class, 'cancelado_por'); }
    
    // Configuracion de Spatie ActivityLog

    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Transferencias');
    }

    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $descripciones = [
            'created'      => 'ha sido creado',
            'updated'      => 'ha sido actualizado',
            'deleted'      => 'ha sido enviado a la papelera',
            'restored'     => 'ha sido restaurado',
            'forceDeleted' => 'ha sido eliminado permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "La transferencia " . $this->codigo_transferencia . " " . $descripcion . ".";
    }
}
