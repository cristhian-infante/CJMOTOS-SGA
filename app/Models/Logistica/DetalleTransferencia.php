<?php

namespace App\Models\Logistica;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\Traits\HasActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Auth\User;
use App\Models\Inventario\Producto;
use App\Models\Inventario\UnidadFisica;
use App\Models\Logistica\ContenedorLpn;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Inventario\Lote;

class DetalleTransferencia extends Model
{
    use LogsActivity, SoftDeletes;
    protected $table = 'transferencia_detalles';

    protected $fillable = [
        'id',
        'transferencia_id',
        'contenedor_lpn_id',
        'producto_id',
        'lote_id',
        'unidad_fisica_id',
        'cantidad',
        'cantidad_recibida',
        'observaciones_recepcion',
        'costo_unitario',
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    // Auditoria
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por(){ return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    // Relaciones
    public function transferencia() { return $this->belongsTo(Transferencia::class, 'transferencia_id'); }
    public function contenedorLpn() { return $this->belongsTo(ContenedorLpn::class, 'contenedor_lpn_id'); }
    public function producto() { return $this->belongsTo(Producto::class, 'producto_id'); }
    public function unidadFisica() { return $this->belongsTo(UnidadFisica::class, 'unidad_fisica_id'); }
    public function lote() { return $this->belongsTo(Lote::class, 'lote_id'); }


    // Configuración de Spatie ActivityLog

    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Transferencias Detalles');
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

        $activity->description = "El detalle de transferencia " . $this->id . " " . $descripcion . ".";
    }
}   
