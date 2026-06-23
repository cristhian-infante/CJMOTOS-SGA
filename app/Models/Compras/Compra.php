<?php

namespace App\Models\Compras;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Auth\User;
use App\Models\Compras\Proveedor;
use App\Models\Compras\CompraDetalle;
use App\Models\General\Sucursal;
use App\Models\Inventario\Lote;
use App\Models\Inventario\UnidadFisica;
use App\Models\Finanzas\MetodoPago;
use App\Models\Finanzas\PagosRealizado;
use App\Models\compras\MotivoCancelacion;

class Compra extends Model
{
    use SoftDeletes, LogsActivity;
    protected $table = 'compras';

    protected $fillable = [
        // Datos principales
        'numero_orden',
        'tipo_compra',
        'proveedor_id',
        'sucursal_destino_id',        
        // Logística Aduanera
        'incoterm',
        'lugar_incoterm',
        'nro_dua',
        'nro_bl',        
        // Costos Detallados
        'moneda',
        'tipo_cambio',
        'impuestos',
        'gastos_envio',
        'seguro',
        'gastos_aduana',
        'total',        
        // Estados y Fechas
        'estado',
        'estado_pago',
        'fecha_compra',
        'fecha_llegada_estimada',
        'fecha_llegada_real',        
        // Otros
        'metodo_pago_id',
        'observaciones', 
        'motivo_cancelacion_id',       
        // Auditoría
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    // --- Relaciones ---
    public function proveedor() { return $this->belongsTo(Proveedor::class, 'proveedor_id'); }
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }
    public function detalles_compra() { return $this->hasMany(CompraDetalle::class, 'compra_id'); }
    public function sucursal_destino() { return $this->belongsTo(Sucursal::class, 'sucursal_destino_id'); }
    public function sucursal_origen() { return $this->belongsTo(Sucursal::class, 'sucursal_origen_id'); }
    public function lotes() { return $this->hasMany(Lote::class, 'compra_id'); }
    public function unidadesFisicas() { return $this->hasMany(UnidadFisica::class, 'compra_id'); }
    public function compraDetalles() { return $this->hasMany(CompraDetalle::class, 'compra_id'); }
    public function metodo_pago() { return $this->belongsTo(MetodoPago::class, 'metodo_pago_id'); }
    public function pagos() { return $this->hasMany(PagosRealizado::class, 'compra_id'); }
    public function getRouteKeyName(){ return 'numero_orden';}
    public function motivo_cancelacion() { return $this->belongsTo(MotivoCancelacion::class, 'motivo_cancelacion_id'); }
    
    // --- Scopes ---
    public function scopePendientes($query) { return $query->where('estado', 'pendiente'); }
    public function scopeEnRecepcion($query) { return $query->where('estado', 'en_recepcion'); }
    public function scopeCompletadas($query) { return $query->where('estado', 'completado'); }
    public function scopeCanceladas($query) { return $query->where('estado', 'cancelado'); }

    // --- Configuración de Spatie Activitylog ---

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Compras');
    }
    
    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $descripciones = [
        'created'      => 'ha sido creada',
        'updated'      => 'ha sido actualizada',
        'deleted'      => 'ha sido enviada a la papelera',
        'restored'     => 'ha sido restaurada',
        'forceDeleted' => 'ha sido eliminada permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "La compra " . $this->numero_orden . " " . $descripcion . ".";
    }
}
