<?php

namespace App\Models\Compras;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Auth\User;
use App\Models\Inventario\Producto;
use App\Models\Inventario\Lote;
use App\Models\Compras\Compra;

class CompraDetalle extends Model
{
    use SoftDeletes,LogsActivity;

    protected $table = 'compra_detalles';

   protected $fillable = [
        // Relaciones
        'compra_id',
        'producto_id',        
        // Cantidades
        'cantidad_pedida',
        'cantidad_recibida',        
        // Precios y costos
        'precio_unitario',
        'descuento',      
        'subtotal',        
        // Auditoría
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    //Auditoria
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    //Relaciones
    public function compra() { return $this->belongsTo(Compra::class); }
    public function producto() { return $this->belongsTo(Producto::class); }
    public function lote() { return $this->belongsTo(Lote::class); }
    public function getPrecioUnitarioAttribute($value) { return (float) $value; }

    // Spatie ActivityLogs
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];
    

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('CompraDetalles');
    }

    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $descripcion = [
        'created'      => 'ha sido creada',
        'updated'      => 'ha sido actualizada',
        'deleted'      => 'ha sido enviada a la papelera',
        'restored'     => 'ha sido restaurada',
        'forceDeleted' => 'ha sido eliminada permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "El detalle de compra " . $this->id . " " . $descripcion . ".";
    }
}
