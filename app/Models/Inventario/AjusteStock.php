<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\Traits\HasActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Auth\User;
use App\Models\Ubicaciones\Sucursal;
use App\Models\UnidadMedida;
use App\Models\Producto;


class AjusteStock extends Model
{
    use LogsActivity, SoftDeletes;

    protected $table = 'ajuste_inventarios';

    protected $fillable = [
        'id',
        'codigo_ajuste',
        'sucursal_id ',
        'producto_id ',
        'unidad_fisica_id ',
        'cantidad_sistema ',
        'cantidad_fisica ',
        'cantidad_ajuste ',
        'tipo_ajuste ',
        'motivo ',
        'observaciones ',
        'fecha_ajuste ',
        'created_by ',
        'updated_by ',
        'created_at ',
        'updated_at ',
    ];

    // Realción
    public function sucursal() { return $this->belongsTo(Sucursal::class, 'sucursal_id'); }
    public function producto() { return $this->belongsTo(Producto::class, 'producto_id'); }
    public function unidadFisica() { return $this->belongsTo(UnidadFisica::class, 'unidad_fisica_id'); }

    // Auditoria   
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    // Configuracion de Spatie ActivityLog
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('AjusteInventarios');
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
        
        $activity->description = "El ajuste de inventario " . $this->codigo_ajuste . " " . $descripcion . ".";
    }

}
