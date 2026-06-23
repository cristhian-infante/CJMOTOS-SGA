<?php

namespace App\Models\Ventas;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\Traits\HasActivity;
use Spatie\Activitylog\LogOptions;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Auth\User;
use App\Models\Ubicaciones\Sucursal;
use Spatie\Activitylog\Models\Activity;

class Venta extends Model
{
    use LogsActivity, SoftDeletes;

    protected $table = 'ventas';

    protected $fillable = [
        'id',
        'sucursal_id',
        'cliente_id',
        'vendedor_id',
        'tipo_comprobante',
        'serie_comprobante',
        'numero_comprobante',
        'fecha_emision',
        'tipo_venta',
        'comision_vendedor',
        'cuotas',
        'tasa_interes_mensual',
        'monto_cuota',
        'fecha_primer_pago',
        'porcentaje_igv',
        'subtotal',
        'igv_total',
        'total',
        'estado',
        'metodo_pago',
        'created_by',
        'updated_by',
        'created_at',
        'updated_at',
    ];

    //Auditoria
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por(){ return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    //Relaciones
    public function sucursal() { return $this->belongsTo(Sucursal::class, 'sucursal_id'); }
    public function cliente() { return $this->belongsTo(Cliente::class, 'cliente_id'); }
    public function vendedor() { return $this->belongsTo(User::class, 'vendedor_id'); }
    
    // Configuracion de Spatie ActivityLog
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Ventas');
    }

    public function tapActivity(Activity $activity, string $eventName)
    {
        $descripcion = [
            'created'      => 'ha sido creada',
            'updated'      => 'ha sido actualizada',
            'deleted'      => 'ha sido enviada a la papelera',
            'restored'     => 'ha sido restaurada',
            'forceDeleted' => 'ha sido eliminada permanentemente',
        ];

        $descripcion = $descripcion[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "La venta " . $this->id . " " . $descripcion . ".";
    }
}
