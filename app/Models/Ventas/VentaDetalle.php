<?php

namespace App\Models\Ventas;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Auth\User;
use App\Models\Inventario\Producto;
use App\Models\Inventario\Lote;
use App\Models\Inventario\UnidadFisica;
use App\Models\Inventario\ContenedorLpn;
use Spatie\Activitylog\Models\Activity;
use Spatie\Activitylog\LogOptions;  // ← AGREGAR ESTE IMPORT


class VentaDetalle extends Model
{
    use LogsActivity, SoftDeletes;

    protected $table = 'venta_detalles';

    protected $fillable = [
        'id',
        'venta_id',
        'producto_id',
        'lote_id',        // ← Corregido: sin espacio después de la comilla
        'unidad_fisica_id', // ← Corregido: sin espacio después de la comilla
        'contenedor_lpn_id', // ← Corregido: sin espacio después de la comilla
        'cantidad',
        'precio_unitario',
        'subtotal',
        'descuento',
        'costo_unitario',
        'comision_detalle',
        'margen_ganancia',
        'created_by',
        'updated_by',
        'deleted_by',
        'deleted_at'
    ];

    // Auditorias
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    // Relaciones
    public function venta() { return $this->belongsTo(Venta::class, 'venta_id'); }
    public function producto() { return $this->belongsTo(Producto::class, 'producto_id'); }
    public function lote() { return $this->belongsTo(Lote::class, 'lote_id'); }
    public function unidad_fisica() { return $this->belongsTo(UnidadFisica::class, 'unidad_fisica_id'); }
    public function contenedor_lpn() { return $this->belongsTo(ContenedorLpn::class, 'contenedor_lpn_id'); }

    // Configuracion de Spatie ActivityLog
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions  
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('VentaDetalles');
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
        
        $activity->description = "El venta detalle " . $this->id . " " . $descripcion . ".";
    }
}